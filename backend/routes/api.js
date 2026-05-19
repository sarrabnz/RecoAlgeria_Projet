const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const supabase = require('../services/supabase');
const store = require('../services/store');

const router = express.Router();
const useDB = !!supabase;

// GET /api/client/api-info
// Retourne la clé API, l'endpoint, les métriques ET le message personnalisé de l'admin
router.get('/api-info', authenticateToken, async (req, res) => {
  try {
    let apiData, metrics, customMessage, sentAt;

    if (useDB) {
      // 1. Récupérer les données de l'API du client (inclut le message admin)
      const { data, error } = await supabase
        .from('client_apis')
        .select('api_key, endpoint, metrics, custom_message, sent_at, results_sent, created_at, updated_at')
        .eq('user_id', req.user.id)
        .maybeSingle();

      if (error) throw error;
      if (!data) return res.status(404).json({ error: "Aucune API générée. Uploadez vos données d'abord." });

      apiData       = data;
      customMessage = data.custom_message || null;
      sentAt        = data.sent_at || null;

      // 2. Récupérer les métriques : priorité à client_apis.metrics, sinon dernier job
      if (data.metrics) {
        metrics = data.metrics;
      } else {
        const { data: lastJob } = await supabase
          .from('jobs')
          .select('metrics')
          .eq('user_id', req.user.id)
          .eq('status', 'completed')
          .order('completed_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        metrics = lastJob?.metrics || null;
      }

    } else {
      // Mode in-memory
      apiData = store.apis?.find(a => a.userId === req.user.id);
      if (!apiData) return res.status(404).json({ error: "Aucune API générée. Uploadez vos données d'abord." });

      const lastJob = (store.jobs || [])
        .filter(j => j.userId === req.user.id && j.status === 'completed')
        .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0];

      metrics       = lastJob?.metrics || null;
      customMessage = apiData.customMessage || null;
      sentAt        = apiData.sentAt || null;
    }

    const endpoint = useDB ? apiData.endpoint : apiData.endpoint;
    const apiKey   = useDB ? apiData.api_key  : apiData.apiKey;

    res.json({
      endpoint,
      apiKey,
      metrics,
      customMessage,
      sentAt,
      resultsSent: useDB ? (apiData.results_sent || false) : true,
      createdAt:   useDB ? apiData.created_at  : apiData.createdAt,
      exampleCurl: `curl -X POST "${endpoint}" \\\n  -H "Authorization: Bearer ${apiKey}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"user_id": "u_example", "top_k": 10}'`,
    });
  } catch (err) {
    console.error('API info error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;