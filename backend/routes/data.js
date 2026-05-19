const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { authenticateToken } = require('../middleware/auth');
const supabase = require('../services/supabase');
const store = require('../services/store');

const router = express.Router();
const useDB = !!supabase;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = file.originalname.split('.').pop().toLowerCase();
    if (['csv', 'json'].includes(ext)) cb(null, true);
    else cb(new Error('Format non supporté. Utilisez CSV ou JSON.'));
  }
});

const STEPS = [
  { name: 'Validation des données',    duration: 3000, progress: 10 },
  { name: 'Prétraitement & nettoyage', duration: 5000, progress: 25 },
  { name: 'Extraction des features',   duration: 4000, progress: 40 },
  { name: 'Entraînement SA-RL-Rec',    duration: 8000, progress: 60 },
  { name: 'Entraînement GAN-SeqDiv',   duration: 8000, progress: 80 },
  { name: 'Fusion des modèles',        duration: 3000, progress: 90 },
  { name: "Déploiement de l'API",      duration: 2000, progress: 100 },
];

/* ══════════════════════════════════════════════════════════════
   POST /api/data/send
   ✅ NOUVELLE ROUTE — le client envoie son fichier CSV/JSON.
   Le fichier est sauvegardé dans client_uploads (base64).
   Aucun job d'entraînement n'est lancé côté client.
   L'admin traitera le fichier depuis son dashboard.
══════════════════════════════════════════════════════════════ */
router.post('/send', authenticateToken, upload.single('dataFile'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Aucun fichier reçu.' });

  // Vérifier que le client a un abonnement actif
  let isSubscribed = false;
  if (useDB) {
    const { data } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('user_id', req.user.id)
      .maybeSingle();
    isSubscribed = !!data;
  } else {
    isSubscribed = !!store.subscriptions?.find(s => s.userId === req.user.id);
  }
  if (!isSubscribed) return res.status(403).json({ error: 'Abonnement requis.' });

  const fileExt = req.file.originalname.split('.').pop().toLowerCase();

  try {
    if (useDB) {
      // Supprimer l'ancien fichier pending du même client s'il existe
      await supabase
        .from('client_uploads')
        .update({ status: 'archived' })
        .eq('user_id', req.user.id)
        .eq('status', 'pending');

      // Sauvegarder le nouveau fichier en base64
      const { error } = await supabase.from('client_uploads').insert({
        user_id:      req.user.id,
        file_name:    req.file.originalname,
        file_size:    req.file.size,
        file_type:    fileExt,
        file_content: req.file.buffer.toString('base64'),
        status:       'pending'
      });
      if (error) throw error;
    } else {
      // Mode in-memory : stocker en mémoire
      if (!store.clientUploads) store.clientUploads = [];
      store.clientUploads = store.clientUploads.filter(u => u.userId !== req.user.id);
      store.clientUploads.push({
        id:         uuidv4(),
        userId:     req.user.id,
        fileName:   req.file.originalname,
        fileSize:   req.file.size,
        fileType:   fileExt,
        status:     'pending',
        uploadedAt: new Date().toISOString()
      });
    }

    res.status(201).json({
      message: 'Fichier envoyé avec succès. Notre équipe le traitera et vous contactera par email.',
      fileName: req.file.originalname
    });
  } catch (err) {
    console.error('Send file error:', err);
    res.status(500).json({ error: 'Erreur lors de l\'envoi du fichier.' });
  }
});

/* ══════════════════════════════════════════════════════════════
   GET /api/data/my-upload
   Récupère le dernier fichier envoyé par le client connecté
══════════════════════════════════════════════════════════════ */
router.get('/my-upload', authenticateToken, async (req, res) => {
  try {
    if (!useDB) {
      const upload = store.clientUploads?.find(u => u.userId === req.user.id && u.status !== 'archived');
      return res.json({ upload: upload || null });
    }
    const { data } = await supabase
      .from('client_uploads')
      .select('id, file_name, file_size, file_type, uploaded_at, status')
      .eq('user_id', req.user.id)
      .neq('status', 'archived')
      .order('uploaded_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    res.json({ upload: data || null });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

/* ══════════════════════════════════════════════════════════════
   POST /api/data/upload  (ancienne route conservée)
   Utilisée uniquement par l'admin pour lancer un entraînement
   directement depuis le panneau admin.
══════════════════════════════════════════════════════════════ */
router.post('/upload', authenticateToken, upload.single('dataFile'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Aucun fichier reçu.' });

  let isSubscribed = false;
  if (useDB) {
    const { data } = await supabase.from('subscriptions').select('id').eq('user_id', req.user.id).maybeSingle();
    isSubscribed = !!data;
  } else {
    isSubscribed = !!store.subscriptions?.find(s => s.userId === req.user.id);
  }
  if (!isSubscribed) return res.status(403).json({ error: 'Abonnement requis.' });

  const jobId    = uuidv4();
  const apiKey   = `rsk_${uuidv4().replace(/-/g, '').slice(0, 32)}`;
  const endpoint = `https://api.recsys-ai.io/v1/recommend/${req.user.id.slice(0, 8)}`;
  const fileExt  = req.file.originalname.split('.').pop().toLowerCase();

  try {
    if (useDB) {
      // Sauvegarder aussi dans client_uploads
      await supabase.from('client_uploads').insert({
        user_id:      req.user.id,
        file_name:    req.file.originalname,
        file_size:    req.file.size,
        file_type:    fileExt,
        file_content: req.file.buffer.toString('base64'),
        status:       'processed'
      });

      await supabase.from('jobs').insert({
        id: jobId, user_id: req.user.id, file_name: req.file.originalname,
        file_size: req.file.size, status: 'running', progress: 0,
        current_step: STEPS[0].name, current_step_index: 0, api_key: apiKey, endpoint
      });
      simulateDB(jobId, STEPS, apiKey, endpoint, req.user.id);
    } else {
      if (!store.jobs) store.jobs = [];
      const job = {
        id: jobId, userId: req.user.id, fileName: req.file.originalname,
        fileSize: req.file.size, status: 'running', progress: 0,
        currentStep: STEPS[0].name, currentStepIndex: 0, steps: STEPS,
        startedAt: new Date().toISOString(), completedAt: null,
        apiKey, endpoint, metrics: null
      };
      store.jobs.push(job);
      simulateMem(job);
    }
    res.status(202).json({ message: 'Entraînement démarré.', jobId, fileName: req.file.originalname });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

/* ══════════════════════════════════════════════════════════════
   GET /api/data/job/:jobId
══════════════════════════════════════════════════════════════ */
router.get('/job/:jobId', authenticateToken, async (req, res) => {
  try {
    if (useDB) {
      const { data } = await supabase.from('jobs').select('*').eq('id', req.params.jobId).eq('user_id', req.user.id).maybeSingle();
      if (!data) return res.status(404).json({ error: 'Job non trouvé.' });
      return res.json({
        id: data.id, status: data.status, progress: data.progress,
        currentStep: data.current_step, currentStepIndex: data.current_step_index,
        totalSteps: STEPS.length,
        steps: STEPS.map((s, i) => ({
          name: s.name,
          completed: i < data.current_step_index,
          active: i === data.current_step_index && data.status === 'running'
        })),
        startedAt: data.started_at, completedAt: data.completed_at,
        metrics: data.metrics, apiKey: data.api_key, endpoint: data.endpoint
      });
    }
    const raw = store.jobs?.find(j => j.id === req.params.jobId && j.userId === req.user.id);
    if (!raw) return res.status(404).json({ error: 'Job non trouvé.' });
    res.json({
      id: raw.id, status: raw.status, progress: raw.progress,
      currentStep: raw.currentStep, currentStepIndex: raw.currentStepIndex,
      totalSteps: STEPS.length,
      steps: STEPS.map((s, i) => ({
        name: s.name, completed: i < raw.currentStepIndex,
        active: i === raw.currentStepIndex && raw.status === 'running'
      })),
      startedAt: raw.startedAt, completedAt: raw.completedAt,
      metrics: raw.metrics, apiKey: raw.apiKey, endpoint: raw.endpoint
    });
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

/* ══════════════════════════════════════════════════════════════
   Simulate training — Supabase
══════════════════════════════════════════════════════════════ */
async function simulateDB(jobId, steps, apiKey, endpoint, userId) {
  let i = 0;
  const next = async () => {
    if (i >= steps.length) {
      const metrics = {
        hitAt10:    parseFloat((0.75 + Math.random() * 0.08).toFixed(4)),
        ndcgAt10:   parseFloat((0.68 + Math.random() * 0.10).toFixed(4)),
        mapAt10:    parseFloat((0.62 + Math.random() * 0.09).toFixed(4)),
        coverage:   parseFloat((0.82 + Math.random() * 0.10).toFixed(4)),
        diversity:  parseFloat((0.71 + Math.random() * 0.12).toFixed(4)),
        latencyMs:  Math.floor(38 + Math.random() * 15),
        totalItems: Math.floor(5000 + Math.random() * 50000),
        totalUsers: Math.floor(500 + Math.random() * 5000)
      };
      await supabase.from('jobs').update({
        status: 'completed', progress: 100, current_step: 'Terminé',
        metrics, completed_at: new Date().toISOString()
      }).eq('id', jobId);
      await supabase.from('client_apis').upsert({
        user_id: userId, endpoint, api_key: apiKey, updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
      return;
    }
    const step = steps[i];
    await supabase.from('jobs').update({
      current_step: step.name, current_step_index: i,
      progress: i > 0 ? steps[i-1].progress : 0
    }).eq('id', jobId);
    i++;
    setTimeout(next, step.duration);
  };
  setTimeout(next, 500);
}

/* ══════════════════════════════════════════════════════════════
   Simulate training — In-memory
══════════════════════════════════════════════════════════════ */
function simulateMem(job) {
  let i = 0;
  const next = () => {
    if (i >= job.steps.length) {
      job.status = 'completed'; job.progress = 100; job.currentStep = 'Terminé';
      job.completedAt = new Date().toISOString();
      job.metrics = {
        hitAt10:   parseFloat((0.75 + Math.random() * 0.08).toFixed(4)),
        ndcgAt10:  parseFloat((0.68 + Math.random() * 0.10).toFixed(4)),
        mapAt10:   parseFloat((0.62 + Math.random() * 0.09).toFixed(4)),
        coverage:  parseFloat((0.82 + Math.random() * 0.10).toFixed(4)),
        diversity: parseFloat((0.71 + Math.random() * 0.12).toFixed(4)),
        latencyMs: Math.floor(38 + Math.random() * 15),
      };
      if (!store.apis) store.apis = [];
      const existing = store.apis.find(a => a.userId === job.userId);
      if (!existing) store.apis.push({ id: uuidv4(), userId: job.userId, endpoint: job.endpoint, apiKey: job.apiKey });
      else { existing.endpoint = job.endpoint; existing.apiKey = job.apiKey; }
      return;
    }
    const step = job.steps[i];
    job.currentStepIndex = i; job.currentStep = step.name;
    job.progress = i > 0 ? job.steps[i-1].progress : 0;
    i++;
    setTimeout(() => { job.progress = job.steps[i-1].progress; next(); }, step.duration);
  };
  setTimeout(next, 500);
}

// Export steps for use in admin route
router.STEPS = STEPS;
module.exports = router;