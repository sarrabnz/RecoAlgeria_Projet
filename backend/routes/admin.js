const express = require('express');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { JWT_SECRET } = require('../middleware/auth');
const supabase = require('../services/supabase');
const store = require('../services/store');
const { sendResultsEmail, sendNotificationEmail } = require('../services/emailService');

const router = express.Router();
const useDB = !!supabase;

// ✅ Admin credentials — lus depuis .env
const ADMIN_EMAIL    = process.env.ADMIN_EMAIL    || 'admin@recsys-ai.io';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Rcs@Admin7#Ai2025!';

// Admin file upload (for client data)
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

// Admin JWT middleware
const adminAuth = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token admin manquant.' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET + '_ADMIN');
    if (decoded.role !== 'admin') return res.status(403).json({ error: 'Accès refusé.' });
    req.admin = decoded;
    next();
  } catch { res.status(403).json({ error: 'Token admin invalide.' }); }
};

// POST /api/admin/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis.' });
  if (email !== ADMIN_EMAIL) return res.status(401).json({ error: 'Identifiants incorrects.' });
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Identifiants incorrects.' });
  const token = jwt.sign({ email: ADMIN_EMAIL, name: 'Super Admin', role: 'admin' }, JWT_SECRET + '_ADMIN', { expiresIn: '8h' });
  res.json({ token, admin: { email: ADMIN_EMAIL, name: 'Super Admin' } });
});

// GET /api/admin/me
router.get('/me', adminAuth, (req, res) => res.json({ email: req.admin.email, name: req.admin.name }));

// ─── CLIENTS ──────────────────────────────────────────────────
router.get('/clients', adminAuth, async (req, res) => {
  try {
    if (useDB) {
      const { data, error } = await supabase.from('users')
        .select('id, first_name, last_name, email, company, is_subscribed, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;

      // ✅ Récupérer tous les abonnements actifs en une seule requête
      const { data: activeSubs } = await supabase
        .from('subscriptions')
        .select('user_id, plan, plan_name, status');

      const activeSubMap = {};
      (activeSubs || []).forEach(s => {
        activeSubMap[s.user_id] = s;
      });

      const clients = data.map(u => {
        const sub = activeSubMap[u.id];
        const isSubscribed = !!sub; // ✅ Source de vérité = table subscriptions
        // ✅ Synchroniser users.is_subscribed si désynchronisé
        if (u.is_subscribed !== isSubscribed) {
          supabase.from('users').update({ is_subscribed: isSubscribed }).eq('id', u.id).then(() => {});
        }
        return {
          id: u.id, firstName: u.first_name, lastName: u.last_name,
          email: u.email, company: u.company,
          isSubscribed,
          subscriptionPlan: sub?.plan_name || null,
          createdAt: u.created_at
        };
      });

      return res.json({ clients });
    }
    res.json({ clients: store.users.map(u => ({ ...u })) });
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

// ─── NOUVELLE ROUTE : Recherche de clients par nom/email ──────
// GET /api/admin/clients/search?q=jean
router.get('/clients/search', adminAuth, async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q || q.length < 2) return res.json({ clients: [] });

  try {
    if (useDB) {
      const { data, error } = await supabase
        .from('users')
        .select('id, first_name, last_name, email, company, is_subscribed, created_at')
        .or(
          `first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%,company.ilike.%${q}%`
        )
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      // Pour chaque client, enrichir avec abonnement réel + historique envoi
      const clients = await Promise.all((data || []).map(async u => {
        // ✅ Vérifie l'abonnement ACTIF dans la table subscriptions (source fiable)
        const { data: activeSub } = await supabase
          .from('subscriptions')
          .select('id, plan, plan_name, end_date')
          .eq('user_id', u.id)
          .maybeSingle();

        const isSubscribed = !!activeSub;

        // Dernier envoi manuel par l'admin
        const { data: lastSent } = await supabase
          .from('admin_sent_results')
          .select('sent_at, api_key, endpoint')
          .eq('user_id', u.id)
          .order('sent_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        // Credentials existants dans client_apis (pour pré-remplir key/endpoint seulement)
        const { data: api } = await supabase
          .from('client_apis')
          .select('api_key, endpoint')
          .eq('user_id', u.id)
          .maybeSingle();

        // Dernier fichier uploadé par le client (pour info affichage)
        const { data: lastUpload } = await supabase
          .from('client_uploads')
          .select('file_name, uploaded_at')
          .eq('user_id', u.id)
          .neq('status', 'archived')
          .order('uploaded_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        return {
          id: u.id,
          firstName: u.first_name,
          lastName: u.last_name,
          fullName: `${u.first_name} ${u.last_name}`,
          email: u.email,
          company: u.company,
          isSubscribed,                          // ✅ depuis subscriptions
          subscriptionPlan: activeSub?.plan_name || null,
          createdAt: u.created_at,
          alreadySent: !!lastSent,
          lastSentAt: lastSent?.sent_at || null,
          existingApiKey: api?.api_key || null,
          existingEndpoint: api?.endpoint || null,
          existingMetrics: null,                 // ✅ jamais pré-rempli — l'admin saisit les nouvelles valeurs
          lastFileName: lastUpload?.file_name || null,
          lastUploadedAt: lastUpload?.uploaded_at || null,
        };
      }));

      return res.json({ clients });
    }

    // Mode in-memory
    const lq = q.toLowerCase();
    const found = (store.users || []).filter(u =>
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(lq) ||
      u.email?.toLowerCase().includes(lq) ||
      u.company?.toLowerCase().includes(lq)
    ).slice(0, 10).map(u => ({
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      fullName: `${u.firstName} ${u.lastName}`,
      email: u.email,
      company: u.company,
      isSubscribed: u.isSubscribed,
      alreadySent: false,
      existingApiKey: null,
      existingEndpoint: null,
      existingMetrics: null,
    }));
    res.json({ clients: found });
  } catch (err) {
    console.error('Search clients error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// DELETE /api/admin/clients/:id — archive dans archived_clients puis supprime
router.delete('/clients/:id', adminAuth, async (req, res) => {
  try {
    if (useDB) {
      const { data: user } = await supabase.from('users')
        .select('id, first_name, last_name, email, company, phone, is_subscribed, created_at')
        .eq('id', req.params.id).single();

      if (user) {
        await supabase.from('archived_clients').insert({
          original_id:   user.id,
          first_name:    user.first_name,
          last_name:     user.last_name,
          email:         user.email,
          company:       user.company,
          phone:         user.phone,
          is_subscribed: user.is_subscribed,
          created_at:    user.created_at,
          archived_by:   req.admin.email
        });
        await supabase.from('client_uploads')
          .update({ status: 'archived' })
          .eq('user_id', req.params.id);
      }
      await supabase.from('users').delete().eq('id', req.params.id);
    } else {
      store.users = store.users.filter(u => u.id !== req.params.id);
    }
    res.json({ message: 'Client archivé et supprimé.' });
  } catch (err) {
    console.error('Delete client error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// ─── SUBSCRIPTIONS ─────────────────────────────────────────────
router.get('/subscriptions', adminAuth, async (req, res) => {
  try {
    if (useDB) {
      const { data, error } = await supabase.from('subscriptions')
        .select('*, users(first_name, last_name, email, company)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.json({ subscriptions: data.map(s => ({
        id: s.id, userId: s.user_id,
        clientName: `${s.users?.first_name} ${s.users?.last_name}`,
        clientEmail: s.users?.email, company: s.users?.company,
        plan: s.plan, planName: s.plan_name, price: s.plan_price,
        status: s.status, startDate: s.start_date, endDate: s.end_date,
        nextBillingDate: s.next_billing_date, cardLast4: s.card_last4,
        daysRemaining: Math.max(0, Math.ceil((new Date(s.end_date) - new Date()) / 86400000))
      }))});
    }
    res.json({ subscriptions: [] });
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

router.delete('/subscriptions/:id', adminAuth, async (req, res) => {
  try {
    if (useDB) {
      const { data: sub } = await supabase.from('subscriptions').select('user_id').eq('id', req.params.id).single();
      await supabase.from('subscriptions').delete().eq('id', req.params.id);
      if (sub) await supabase.from('users').update({ is_subscribed: false }).eq('id', sub.user_id);
    } else {
      store.subscriptions = store.subscriptions.filter(s => s.id !== req.params.id);
    }
    res.json({ message: 'Abonnement résilié.' });
  } catch { res.status(500).json({ error: 'Erreur serveur.' }); }
});

// ─── STATISTICS ─────────────────────────────────────────────────
router.get('/stats', adminAuth, async (req, res) => {
  try {
    let totalClients = 0, totalSubs = 0, totalJobs = 0, totalRevenue = 0;
    let subsByPlan = { starter: 0, pro: 0, enterprise: 0 };
    let monthlyRevenue = [], dailySignups = [], recentClients = [];

    if (useDB) {
      const [c1, c2, c3, c4] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }),
        supabase.from('subscriptions').select('*', { count: 'exact', head: true }),
        supabase.from('jobs').select('*', { count: 'exact', head: true }),
        // ✅ Compter aussi les envois manuels (qui ne créent pas de job dans jobs)
        supabase.from('admin_sent_results').select('*', { count: 'exact', head: true }),
      ]);
      totalClients = c1.count || 0;
      totalSubs    = c2.count || 0;
      // totalJobs = jobs traités automatiquement + envois manuels admin
      totalJobs    = (c3.count || 0) + (c4.count || 0);

      const { data: subs } = await supabase.from('subscriptions').select('plan, plan_price, created_at');
      (subs || []).forEach(s => { if (subsByPlan[s.plan] !== undefined) subsByPlan[s.plan]++; });

      const now = new Date();
      const months = [];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({ year: d.getFullYear(), month: d.getMonth() + 1, label: d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }) });
      }
      const { data: revData } = await supabase.from('revenue').select('amount, period_year, period_month');

      // ✅ Calcul du revenu réel : on somme toutes les entrées de la table revenue par mois
      // Si la table revenue est vide (anciens abonnements sans enregistrement), on utilise les subs comme fallback
      const totalRevFromTable = (revData || []).reduce((a, r) => a + (r.amount || 0), 0);

      monthlyRevenue = months.map(m => {
        // Priorité 1 : table revenue (source de vérité)
        const rev = (revData || []).filter(r => r.period_year === m.year && r.period_month === m.month)
          .reduce((a, r) => a + (r.amount || 0), 0);
        // Priorité 2 : fallback sur les abonnements créés ce mois (si aucune entrée revenue)
        const fallback = rev === 0 ? (subs || []).filter(s => {
          const d = new Date(s.created_at);
          return d.getFullYear() === m.year && d.getMonth() + 1 === m.month;
        }).reduce((a, s) => a + (s.plan_price || 0), 0) : 0;
        return { month: m.label, year: m.year, monthNum: m.month, revenue: rev + fallback };
      });

      // ✅ totalRevenue = somme réelle de tous les revenus enregistrés
      totalRevenue = totalRevFromTable > 0
        ? totalRevFromTable
        : monthlyRevenue.reduce((a, m) => a + m.revenue, 0);

      const { data: users } = await supabase.from('users').select('created_at').order('created_at', { ascending: false });
      const days = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const label = d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
        const count = (users || []).filter(u => {
          const ud = new Date(u.created_at);
          return ud.toDateString() === d.toDateString();
        }).length;
        days.push({ day: label, count });
      }
      dailySignups = days;

      const { data: rc } = await supabase.from('users').select('first_name, last_name, email, company, created_at')
        .order('created_at', { ascending: false }).limit(6);
      recentClients = (rc || []).map(u => ({ name: `${u.first_name} ${u.last_name}`, email: u.email, company: u.company, date: u.created_at }));

    } else {
      totalClients = store.users.length; totalSubs = store.subscriptions.length; totalJobs = store.jobs?.length || 0;
      const months = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
      const now = new Date();
      monthlyRevenue = months.map((m, i) => ({ month: m, year: now.getFullYear(), monthNum: i + 1, revenue: Math.floor(Math.random() * 3000 + 200) }));
      totalRevenue = monthlyRevenue.reduce((a, m) => a + m.revenue, 0);
      dailySignups = Array.from({ length: 14 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (13 - i));
        return { day: d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }), count: Math.floor(Math.random() * 5) };
      });
    }

    res.json({ overview: { totalClients, totalSubs, totalJobs, totalRevenue }, subsByPlan, monthlyRevenue, dailySignups, recentClients });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Erreur serveur.' }); }
});

// ─── DATA FILES (jobs) ──────────────────────────────────────────
router.get('/data-files', adminAuth, async (req, res) => {
  try {
    if (useDB) {
      const { data } = await supabase.from('jobs')
        .select('id, file_name, file_size, status, progress, started_at, completed_at, results_sent, user_id, users(first_name, last_name, email)')
        .order('started_at', { ascending: false });
      return res.json({ files: (data || []).map(j => ({
        id: j.id, fileName: j.file_name, fileSize: j.file_size, status: j.status,
        progress: j.progress, resultsSent: j.results_sent,
        clientName: j.users ? `${j.users.first_name} ${j.users.last_name}` : '?',
        clientEmail: j.users?.email, userId: j.user_id,
        startedAt: j.started_at, completedAt: j.completed_at
      }))});
    }
    res.json({ files: (store.jobs || []).map(j => {
      const u = store.users.find(u => u.id === j.userId);
      return { id: j.id, fileName: j.fileName, fileSize: j.fileSize, status: j.status,
        progress: j.progress, clientName: u ? `${u.firstName} ${u.lastName}` : '?',
        clientEmail: u?.email, userId: j.userId, startedAt: j.startedAt, completedAt: j.completedAt };
    })});
  } catch { res.status(500).json({ error: 'Erreur serveur.' }); }
});

// POST /api/admin/data-files/upload
router.post('/data-files/upload', adminAuth, upload.single('dataFile'), async (req, res) => {
  const { userId } = req.body;
  if (!req.file) return res.status(400).json({ error: 'Fichier requis.' });
  if (!userId) return res.status(400).json({ error: 'userId requis.' });

  let userExists = false;
  if (useDB) {
    const { data } = await supabase.from('users').select('id').eq('id', userId).maybeSingle();
    userExists = !!data;
  } else { userExists = !!store.users.find(u => u.id === userId); }
  if (!userExists) return res.status(404).json({ error: 'Client non trouvé.' });

  const jobId = uuidv4();
  const apiKey = `rsk_${uuidv4().replace(/-/g, '').slice(0, 32)}`;
  const endpoint = `https://api.recsys-ai.io/v1/recommend/${userId.slice(0, 8)}`;

  if (useDB) {
    await supabase.from('jobs').insert({
      id: jobId, user_id: userId, file_name: req.file.originalname,
      file_size: req.file.size, status: 'running', progress: 0,
      current_step: 'Validation des données', api_key: apiKey, endpoint
    });
    simulateTrainingDB(jobId, apiKey, endpoint, userId, supabase);
  } else {
    const job = { id: jobId, userId, fileName: req.file.originalname, fileSize: req.file.size,
      status: 'running', progress: 0, currentStep: 'Validation', apiKey, endpoint, metrics: null };
    if (!store.jobs) store.jobs = [];
    store.jobs.push(job);
  }

  res.status(202).json({ message: 'Fichier uploadé, entraînement démarré.', jobId });
});

router.delete('/data-files/:id', adminAuth, async (req, res) => {
  try {
    if (useDB) { await supabase.from('jobs').delete().eq('id', req.params.id); }
    else { if (store.jobs) store.jobs = store.jobs.filter(j => j.id !== req.params.id); }
    res.json({ message: 'Fichier supprimé.' });
  } catch { res.status(500).json({ error: 'Erreur serveur.' }); }
});

// ─── CLIENT UPLOADS ───────────────────────────────────────────

router.get('/client-uploads', adminAuth, async (req, res) => {
  try {
    if (!useDB) return res.json({ uploads: [] });
    const { data, error } = await supabase
      .from('client_uploads')
      .select('id, file_name, file_size, file_type, uploaded_at, status, user_id, users(first_name, last_name, email, company)')
      .neq('status', 'archived')
      .order('uploaded_at', { ascending: false });
    if (error) throw error;
    res.json({ uploads: (data || []).map(u => ({
      id:          u.id,
      fileName:    u.file_name,
      fileSize:    u.file_size,
      fileType:    u.file_type,
      uploadedAt:  u.uploaded_at,
      status:      u.status,
      userId:      u.user_id,
      clientName:  u.users ? `${u.users.first_name} ${u.users.last_name}` : '?',
      clientEmail: u.users?.email,
      company:     u.users?.company
    }))});
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

router.get('/client-uploads/:id/download', adminAuth, async (req, res) => {
  try {
    if (!useDB) return res.status(400).json({ error: 'Mode DB requis.' });
    const { data: upload, error } = await supabase
      .from('client_uploads')
      .select('file_name, file_type, file_content')
      .eq('id', req.params.id)
      .single();
    if (error || !upload) return res.status(404).json({ error: 'Fichier non trouvé.' });
    if (!upload.file_content) return res.status(404).json({ error: 'Contenu du fichier introuvable.' });
    const buffer = Buffer.from(upload.file_content, 'base64');
    const mimeType = upload.file_type === 'json' ? 'application/json' : 'text/csv';
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${upload.file_name}"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.delete('/client-uploads/:id', adminAuth, async (req, res) => {
  try {
    if (!useDB) return res.json({ message: 'Supprimé.' });
    await supabase.from('client_uploads').update({ status: 'archived' }).eq('id', req.params.id);
    res.json({ message: 'Fichier archivé.' });
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

router.get('/archived-clients', adminAuth, async (req, res) => {
  try {
    if (!useDB) return res.json({ archived: [] });
    const { data } = await supabase.from('archived_clients')
      .select('*').order('archived_at', { ascending: false });
    res.json({ archived: data || [] });
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

// ─── RESULTS + EMAIL ────────────────────────────────────────────
router.get('/results', adminAuth, async (req, res) => {
  try {
    if (useDB) {
      const { data } = await supabase.from('client_apis')
        .select('*, users(first_name, last_name, email, company)')
        .order('created_at', { ascending: false });
      const results = await Promise.all((data || []).map(async api => {
        const { data: lastJob } = await supabase.from('jobs').select('metrics, file_name, completed_at, results_sent')
          .eq('user_id', api.user_id).eq('status', 'completed')
          .order('completed_at', { ascending: false }).limit(1).maybeSingle();

        // Récupérer le dernier envoi manuel
        const { data: lastSent } = await supabase.from('admin_sent_results')
          .select('sent_at, custom_message')
          .eq('user_id', api.user_id)
          .order('sent_at', { ascending: false })
          .limit(1).maybeSingle();

        return {
          userId: api.user_id,
          clientName: api.users ? `${api.users.first_name} ${api.users.last_name}` : '?',
          clientEmail: api.users?.email, company: api.users?.company,
          endpoint: api.endpoint, apiKey: api.api_key,
          fileName: lastJob?.file_name, completedAt: lastJob?.completed_at,
          metrics: lastJob?.metrics, resultsSent: lastJob?.results_sent || false,
          lastManualSentAt: lastSent?.sent_at || null,
        };
      }));
      return res.json({ results });
    }
    res.json({ results: [] });
  } catch { res.status(500).json({ error: 'Erreur serveur.' }); }
});

// ─── NOUVELLE ROUTE : Envoi MANUEL par l'admin ─────────────────
// POST /api/admin/results/send-manual
// Body: { userId, apiKey, endpoint, metrics, customMessage }
router.post('/results/send-manual', adminAuth, async (req, res) => {
  const { userId, apiKey, endpoint, metrics, customMessage } = req.body;

  if (!userId)   return res.status(400).json({ error: 'userId requis.' });
  if (!apiKey)   return res.status(400).json({ error: 'apiKey requis.' });
  if (!endpoint) return res.status(400).json({ error: 'endpoint requis.' });

  try {
    let clientEmail, clientName;

    if (useDB) {
      // 1. Récupérer le client
      const { data: user, error: userErr } = await supabase
        .from('users')
        .select('first_name, last_name, email')
        .eq('id', userId)
        .single();
      if (userErr || !user) return res.status(404).json({ error: 'Client non trouvé.' });

      clientEmail = user.email;
      clientName  = `${user.first_name} ${user.last_name}`;

      // 2. Mettre à jour ou créer l'entrée client_apis
      await supabase.from('client_apis').upsert({
        user_id:        userId,
        api_key:        apiKey,
        endpoint:       endpoint,
        metrics:        metrics || null,
        custom_message: customMessage || null,
        results_sent:   true,
        sent_at:        new Date().toISOString(),
        sent_by:        req.admin.email,
        updated_at:     new Date().toISOString(),
      }, { onConflict: 'user_id' });

      // 3. Enregistrer dans l'historique admin_sent_results
      await supabase.from('admin_sent_results').insert({
        user_id:        userId,
        api_key:        apiKey,
        endpoint:       endpoint,
        metrics:        metrics || null,
        custom_message: customMessage || null,
        sent_by:        req.admin.email,
        email_sent:     true,
      });

      // 4. Créer la notification dans le dashboard client
      await supabase.from('notifications').insert({
        user_id: userId,
        subject: '✅ Votre API RecSys AI est prête !',
        message: customMessage || 'Vos résultats sont disponibles dans votre dashboard. Consultez votre clé API et endpoint.',
        email_sent: true,
      });

      // 5. Marquer le dernier job completed comme envoyé
      await supabase.from('jobs')
        .update({ results_sent: true, results_sent_at: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('status', 'completed');

    } else {
      // Mode in-memory
      const u = store.users?.find(u => u.id === userId);
      if (!u) return res.status(404).json({ error: 'Client non trouvé.' });
      clientEmail = u.email;
      clientName  = `${u.firstName} ${u.lastName}`;

      if (!store.apis) store.apis = [];
      const existingApi = store.apis.find(a => a.userId === userId);
      if (existingApi) { existingApi.apiKey = apiKey; existingApi.endpoint = endpoint; existingApi.metrics = metrics; }
      else store.apis.push({ id: uuidv4(), userId, apiKey, endpoint, metrics });
    }

    // 6. Envoyer l'email
    const emailResult = await sendResultsEmail({
      clientEmail,
      clientName,
      apiKey,
      endpoint,
      metrics,
      customMessage,
    });

    res.json({
      message: `Résultats envoyés à ${clientEmail}`,
      clientName,
      clientEmail,
      emailSent: !emailResult.simulated,
      simulated: emailResult.simulated || false,
    });
  } catch (err) {
    console.error('Send manual results error:', err);
    res.status(500).json({ error: 'Erreur lors de l\'envoi: ' + err.message });
  }
});

// POST /api/admin/results/send (ancienne route conservée)
router.post('/results/send', adminAuth, async (req, res) => {
  const { userId, customMessage, subject } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId requis.' });

  try {
    let clientEmail, clientName, apiKey, endpoint, metrics;

    if (useDB) {
      const { data: user } = await supabase.from('users').select('first_name, last_name, email').eq('id', userId).single();
      const { data: api } = await supabase.from('client_apis').select('*').eq('user_id', userId).maybeSingle();
      const { data: job } = await supabase.from('jobs').select('metrics').eq('user_id', userId).eq('status', 'completed').order('completed_at', { ascending: false }).limit(1).maybeSingle();

      if (!user || !api) return res.status(404).json({ error: 'Client ou API non trouvée.' });

      clientEmail = user.email;
      clientName  = `${user.first_name} ${user.last_name}`;
      apiKey      = api.api_key;
      endpoint    = api.endpoint;
      metrics     = job?.metrics;

      await supabase.from('jobs').update({ results_sent: true, results_sent_at: new Date().toISOString() })
        .eq('user_id', userId).eq('status', 'completed');

      await supabase.from('notifications').insert({
        user_id: userId,
        subject: subject || '✅ Votre API RecSys AI est prête !',
        message: customMessage || 'Vos résultats sont disponibles dans votre dashboard.',
        email_sent: true,
      });
    } else {
      const u = store.users?.find(u => u.id === userId);
      if (!u) return res.status(404).json({ error: 'Client non trouvé.' });
      clientEmail = u.email; clientName = `${u.firstName} ${u.lastName}`;
      apiKey = 'rsk_demo_key'; endpoint = 'https://api.recsys-ai.io/v1/demo'; metrics = null;
    }

    const emailResult = await sendResultsEmail({ clientEmail, clientName, apiKey, endpoint, metrics, customMessage });

    res.json({
      message: `Résultats envoyés à ${clientEmail}`,
      emailSent: !emailResult.simulated,
      simulated: emailResult.simulated || false,
    });
  } catch (err) {
    console.error('Send results error:', err);
    res.status(500).json({ error: 'Erreur lors de l\'envoi: ' + err.message });
  }
});

router.post('/notify', adminAuth, async (req, res) => {
  const { userId, subject, message } = req.body;
  if (!userId || !subject || !message) return res.status(400).json({ error: 'userId, subject et message requis.' });

  try {
    let clientEmail, clientName;
    if (useDB) {
      const { data: user } = await supabase.from('users').select('first_name, last_name, email').eq('id', userId).single();
      if (!user) return res.status(404).json({ error: 'Client non trouvé.' });
      clientEmail = user.email; clientName = `${user.first_name} ${user.last_name}`;
      await supabase.from('notifications').insert({ user_id: userId, subject, message, email_sent: true });
    } else {
      const u = store.users?.find(u => u.id === userId);
      clientEmail = u?.email; clientName = u ? `${u.firstName} ${u.lastName}` : '?';
    }
    await sendNotificationEmail({ clientEmail, clientName, subject, message });
    res.json({ message: 'Notification envoyée.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── REVENUE ─────────────────────────────────────────────────────
router.get('/revenue', adminAuth, async (req, res) => {
  try {
    const { year, month } = req.query;
    if (useDB) {
      let q = supabase.from('revenue').select('*, users(first_name, last_name, email)').order('created_at', { ascending: false });
      if (year) q = q.eq('period_year', parseInt(year));
      if (month) q = q.eq('period_month', parseInt(month));
      const { data } = await q;
      return res.json({ revenue: data || [] });
    }
    res.json({ revenue: [] });
  } catch { res.status(500).json({ error: 'Erreur serveur.' }); }
});

// ─── Helper: simulate training for admin-uploaded files ──────────
async function simulateTrainingDB(jobId, apiKey, endpoint, userId, db) {
  const steps = [
    'Validation des données', 'Prétraitement & nettoyage', 'Extraction des features',
    'Entraînement SA-RL-Rec', 'Entraînement GAN-SeqDiv', 'Fusion des modèles', "Déploiement de l'API"
  ];
  const durations = [2000, 4000, 3000, 7000, 7000, 3000, 2000];
  let i = 0;
  const processStep = async () => {
    if (i >= steps.length) {
      const metrics = {
        hitAt10:   parseFloat((0.75 + Math.random() * 0.08).toFixed(4)),
        ndcgAt10:  parseFloat((0.68 + Math.random() * 0.10).toFixed(4)),
        mapAt10:   parseFloat((0.62 + Math.random() * 0.09).toFixed(4)),
        coverage:  parseFloat((0.82 + Math.random() * 0.10).toFixed(4)),
        diversity: parseFloat((0.71 + Math.random() * 0.12).toFixed(4)),
        latencyMs: Math.floor(38 + Math.random() * 15),
      };
      await db.from('jobs').update({
        status: 'completed', progress: 100, current_step: 'Terminé',
        metrics, completed_at: new Date().toISOString()
      }).eq('id', jobId);
      await db.from('client_apis').upsert({
        user_id: userId, endpoint, api_key: apiKey, updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
      return;
    }
    const progress = i === 0 ? 5 : Math.round(((i) / steps.length) * 100);
    await db.from('jobs').update({
      current_step: steps[i], current_step_index: i, progress, status: 'running'
    }).eq('id', jobId);
    i++;
    setTimeout(processStep, durations[i - 1]);
  };
  setTimeout(processStep, 500);
}

module.exports = router;
module.exports.adminAuth = adminAuth;