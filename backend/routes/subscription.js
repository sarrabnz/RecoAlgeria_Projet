const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authenticateToken } = require('../middleware/auth');
const supabase = require('../services/supabase');
const store = require('../services/store');

const router = express.Router();
const useDB = !!supabase;

const PLANS = {
  starter:    { name: 'Starter',    price: 0,     requests: 10000,  models: 1,  retraining: 1,  color: 'teal'   },
  pro:        { name: 'Pro',        price: 15000, requests: 200000, models: 5,  retraining: -1, color: 'indigo' },
  enterprise: { name: 'Enterprise', price: 0,   requests: -1,     models: -1, retraining: -1, color: 'amber'  }
};

const calcDaysRemaining = (endDate) => {
  if (!endDate) return 0;
  const diff = new Date(endDate) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};

// POST /api/subscription/subscribe
router.post('/subscribe', authenticateToken, async (req, res) => {
  const { plan, cardNumber, cardName, cardExpiry, cardCvv } = req.body;

  if (!plan || !PLANS[plan]) return res.status(400).json({ error: 'Plan invalide.' });
  if (!cardNumber || !cardName || !cardExpiry || !cardCvv)
    return res.status(400).json({ error: 'Informations de carte incomplètes.' });

  const cleanCard = cardNumber.replace(/\s/g, '');
  if (cleanCard.length < 16) return res.status(400).json({ error: 'Numéro de carte invalide.' });

  const p = PLANS[plan];
  const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const now = new Date();

  try {
    if (useDB) {
      const { data: existing } = await supabase
        .from('subscriptions').select('id, plan').eq('user_id', req.user.id).maybeSingle();

      if (existing) {
        // ✅ Mise à jour de l'abonnement existant
        const { data: updated } = await supabase.from('subscriptions')
          .update({
            plan, plan_name: p.name, plan_price: p.price, plan_requests: p.requests,
            plan_models: p.models, card_last4: cleanCard.slice(-4),
            end_date: endDate, next_billing_date: endDate,
            status: 'active',
            updated_at: now.toISOString()
          })
          .eq('user_id', req.user.id).select().single();

        // ✅ Toujours marquer comme abonné
        await supabase.from('users').update({ is_subscribed: true }).eq('id', req.user.id);

        // ✅ Enregistrer le revenu même pour un renouvellement/changement de plan
        if (p.price > 0) {
          await supabase.from('revenue').insert({
            user_id: req.user.id, amount: p.price, plan,
            period_year: now.getFullYear(), period_month: now.getMonth() + 1
          });
        }

        return res.json({ message: 'Abonnement mis à jour.', subscription: updated });
      }

      // ✅ Nouvel abonnement
      const { data: newSub, error } = await supabase.from('subscriptions')
        .insert({
          user_id: req.user.id, plan, plan_name: p.name, plan_price: p.price,
          plan_requests: p.requests, plan_models: p.models, status: 'active',
          card_last4: cleanCard.slice(-4), end_date: endDate, next_billing_date: endDate
        })
        .select().single();
      if (error) throw error;

      // ✅ Synchroniser is_subscribed dans users
      await supabase.from('users').update({ is_subscribed: true }).eq('id', req.user.id);

      // ✅ Enregistrer le revenu
      if (p.price > 0) {
        await supabase.from('revenue').insert({
          user_id: req.user.id, amount: p.price, plan,
          period_year: now.getFullYear(), period_month: now.getMonth() + 1
        });
      }

      return res.status(201).json({ message: `Abonnement ${p.name} activé.`, subscription: newSub });

    } else {
      const existing = store.subscriptions.find(s => s.userId === req.user.id);
      if (existing) {
        Object.assign(existing, { plan, planDetails: p, endDate, updatedAt: now.toISOString() });
        return res.json({ message: 'Abonnement mis à jour.' });
      }
      const newSub = {
        id: uuidv4(), userId: req.user.id, plan, planDetails: p, status: 'active',
        startDate: now.toISOString(), endDate, nextBillingDate: endDate,
        cardLast4: cleanCard.slice(-4)
      };
      store.subscriptions.push(newSub);
      const user = store.users.find(u => u.id === req.user.id);
      if (user) user.isSubscribed = true;
      return res.status(201).json({ message: `Abonnement ${p.name} activé.`, subscription: newSub });
    }
  } catch (err) {
    console.error('Subscribe error:', err);
    res.status(500).json({ error: 'Erreur lors de la souscription.' });
  }
});

// GET /api/subscription/status
router.get('/status', authenticateToken, async (req, res) => {
  try {
    let sub = null;
    if (useDB) {
      const { data } = await supabase.from('subscriptions').select('*').eq('user_id', req.user.id).maybeSingle();
      sub = data;
    } else {
      sub = store.subscriptions.find(s => s.userId === req.user.id);
    }

    if (!sub) return res.json({ isSubscribed: false });

    let apiEndpoint = null;
    let unreadNotifs = 0;

    if (useDB) {
      const { data: apiData } = await supabase.from('client_apis').select('endpoint').eq('user_id', req.user.id).maybeSingle();
      apiEndpoint = apiData?.endpoint || null;
      const { count } = await supabase.from('notifications').select('*', { count: 'exact', head: true })
        .eq('user_id', req.user.id).eq('is_read', false);
      unreadNotifs = count || 0;
    } else {
      apiEndpoint = store.apis?.find(a => a.userId === req.user.id)?.endpoint || null;
    }

    const endDate = useDB ? sub.end_date : sub.endDate;
    const daysRemaining = calcDaysRemaining(endDate);

    const subscription = useDB ? {
      id: sub.id, plan: sub.plan, status: sub.status,
      startDate: sub.start_date, endDate: sub.end_date,
      nextBillingDate: sub.next_billing_date,
      cardLast4: sub.card_last4, daysRemaining,
      planDetails: { name: sub.plan_name, price: sub.plan_price, requests: sub.plan_requests, models: sub.plan_models },
      apiEndpoint
    } : { ...sub, daysRemaining, apiEndpoint };

    res.json({ isSubscribed: true, subscription, unreadNotifs });
  } catch (err) {
    console.error('Status error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// GET /api/subscription/plans
router.get('/plans', (req, res) => res.json({ plans: PLANS }));

// GET /api/subscription/notifications
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    if (useDB) {
      const { data } = await supabase.from('notifications')
        .select('*').eq('user_id', req.user.id)
        .order('created_at', { ascending: false }).limit(20);
      // Mark all as read
      await supabase.from('notifications').update({ is_read: true })
        .eq('user_id', req.user.id).eq('is_read', false);
      return res.json({ notifications: data || [] });
    }
    res.json({ notifications: [] });
  } catch (err) { res.status(500).json({ error: 'Erreur serveur.' }); }
});

module.exports = router;