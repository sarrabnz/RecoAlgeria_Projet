const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');
const supabase = require('../services/supabase');
const store = require('../services/store');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/emailService');

const router = express.Router();
const useDB = !!supabase;

// ─── Helpers ─────────────────────────────────────────────────
const generateToken = () => crypto.randomBytes(32).toString('hex');

// ─── POST /api/auth/register ──────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password, company } = req.body;

    if (!firstName || !lastName || !email || !password)
      return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis.' });
    if (password.length < 8)
      return res.status(400).json({ error: 'Le mot de passe doit avoir au moins 8 caractères.' });

    const hashedPassword = await bcrypt.hash(password, 12);

    if (useDB) {
      const { data: existing } = await supabase.from('users').select('id').eq('email', email).maybeSingle();
      if (existing) return res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });

      const { data: newUser, error } = await supabase
        .from('users')
        .insert({ first_name: firstName, last_name: lastName, email, password: hashedPassword, company: company || '', is_subscribed: false, email_verified: false })
        .select().single();

      if (error) throw error;

      // Créer un token de vérification email
      const verifyToken = generateToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24h
      await supabase.from('email_verification_tokens').insert({
        user_id: newUser.id, token: verifyToken, expires_at: expiresAt
      });

      // Envoyer email de vérification
      await sendVerificationEmail({
        clientEmail: email,
        clientName: `${firstName} ${lastName}`,
        token: verifyToken,
      });

      return res.status(201).json({
        message: 'Compte créé avec succès. Vérifiez votre email pour l\'activer.',
        requiresVerification: true,
        user: { id: newUser.id, firstName: newUser.first_name, lastName: newUser.last_name, email: newUser.email }
      });

    } else {
      const existing = store.users.find(u => u.email === email);
      if (existing) return res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });

      const newUser = { id: uuidv4(), firstName, lastName, email, password: hashedPassword, company: company || '', createdAt: new Date().toISOString(), isSubscribed: false, emailVerified: false };
      store.users.push(newUser);

      // Mode dev: auto-vérifié
      const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({
        message: 'Compte créé avec succès.',
        token,
        user: { id: newUser.id, firstName, lastName, email, company: company || '', isSubscribed: false }
      });
    }
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Erreur lors de la création du compte.' });
  }
});

// ─── GET /api/auth/verify-email/:token ───────────────────────
router.get('/verify-email/:token', async (req, res) => {
  try {
    const { token } = req.params;
    if (!useDB) return res.status(200).json({ message: 'Email vérifié (mode dev).' });

    const { data: record } = await supabase
      .from('email_verification_tokens')
      .select('*').eq('token', token).maybeSingle();

    if (!record) return res.status(400).json({ error: 'Token invalide ou expiré.' });
    if (new Date(record.expires_at) < new Date()) {
      await supabase.from('email_verification_tokens').delete().eq('id', record.id);
      return res.status(400).json({ error: 'Token expiré. Veuillez vous réinscrire.' });
    }

    await supabase.from('users').update({ email_verified: true }).eq('id', record.user_id);
    await supabase.from('email_verification_tokens').delete().eq('id', record.id);

    // Rediriger vers le frontend
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/?verified=1`);
  } catch (err) {
    console.error('Verify email error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// ─── POST /api/auth/login ─────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis.' });

    let user, isSubscribed;

    if (useDB) {
      const { data } = await supabase.from('users').select('*').eq('email', email).maybeSingle();
      if (!data) return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
      const valid = await bcrypt.compare(password, data.password);
      if (!valid) return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });

      // Vérification email obligatoire (optionnel: commenter si désiré)
      // if (!data.email_verified) return res.status(403).json({ error: 'Veuillez vérifier votre email avant de vous connecter.' });

      user = data;
      const { data: sub } = await supabase.from('subscriptions').select('id').eq('user_id', user.id).maybeSingle();
      isSubscribed = !!sub;
    } else {
      user = store.users.find(u => u.email === email);
      if (!user) return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
      isSubscribed = !!store.subscriptions.find(s => s.userId === user.id);
    }

    const token = jwt.sign({ id: user.id, email: user.email, jti: uuidv4() }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      message: 'Connexion réussie.',
      token,
      user: {
        id: user.id,
        firstName: useDB ? user.first_name : user.firstName,
        lastName: useDB ? user.last_name : user.lastName,
        email: user.email, company: user.company, isSubscribed,
        emailVerified: useDB ? user.email_verified : true
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Erreur lors de la connexion.' });
  }
});

// ─── POST /api/auth/logout ────────────────────────────────────
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token && useDB) {
      // Blacklister le token jusqu'à son expiration naturelle
      const decoded = jwt.decode(token);
      const expiresAt = decoded?.exp ? new Date(decoded.exp * 1000).toISOString() : new Date(Date.now() + 7 * 24 * 3600000).toISOString();
      await supabase.from('revoked_tokens').insert({ token_jti: decoded?.jti || token.slice(-32), expires_at: expiresAt });
    } else if (token) {
      // Mode dev: stocker en mémoire
      const decoded = jwt.decode(token);
      if (decoded?.jti) store.revokedTokens = [...(store.revokedTokens || []), decoded.jti];
    }

    res.json({ message: 'Déconnexion réussie.' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Erreur lors de la déconnexion.' });
  }
});

// ─── POST /api/auth/forgot-password ──────────────────────────
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email requis.' });

    // Toujours répondre 200 pour ne pas révéler si l'email existe
    const response = { message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' };

    if (useDB) {
      const { data: user } = await supabase.from('users').select('id,first_name,last_name').eq('email', email).maybeSingle();
      if (user) {
        const resetToken = generateToken();
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1h

        // Supprimer les anciens tokens
        await supabase.from('password_reset_tokens').delete().eq('user_id', user.id);
        await supabase.from('password_reset_tokens').insert({ user_id: user.id, token: resetToken, expires_at: expiresAt });

        await sendPasswordResetEmail({
          clientEmail: email,
          clientName: `${user.first_name} ${user.last_name}`,
          token: resetToken,
        });
      }
    } else {
      console.log(`[DEV] Password reset requested for: ${email}`);
    }

    res.json(response);
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// ─── POST /api/auth/reset-password ───────────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ error: 'Token et nouveau mot de passe requis.' });
    if (newPassword.length < 8) return res.status(400).json({ error: 'Le mot de passe doit faire au moins 8 caractères.' });

    if (!useDB) return res.json({ message: 'Mot de passe réinitialisé (mode dev).' });

    const { data: record } = await supabase.from('password_reset_tokens').select('*').eq('token', token).maybeSingle();
    if (!record) return res.status(400).json({ error: 'Token invalide ou expiré.' });
    if (new Date(record.expires_at) < new Date()) {
      await supabase.from('password_reset_tokens').delete().eq('id', record.id);
      return res.status(400).json({ error: 'Ce lien a expiré. Refaites une demande de réinitialisation.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await supabase.from('users').update({ password: hashedPassword }).eq('id', record.user_id);
    await supabase.from('password_reset_tokens').delete().eq('id', record.id);

    res.json({ message: 'Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

// ─── GET /api/auth/me ─────────────────────────────────────────
router.get('/me', authenticateToken, async (req, res) => {
  try {
    let user, isSubscribed;

    if (useDB) {
      const { data } = await supabase.from('users').select('*').eq('id', req.user.id).maybeSingle();
      if (!data) return res.status(404).json({ error: 'Utilisateur non trouvé.' });
      user = data;
      const { data: sub } = await supabase.from('subscriptions').select('id').eq('user_id', user.id).maybeSingle();
      isSubscribed = !!sub;
    } else {
      user = store.users.find(u => u.id === req.user.id);
      if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé.' });
      isSubscribed = !!store.subscriptions.find(s => s.userId === user.id);
    }

    res.json({
      id: user.id,
      firstName: useDB ? user.first_name : user.firstName,
      lastName: useDB ? user.last_name : user.lastName,
      email: user.email, company: user.company, isSubscribed,
      emailVerified: useDB ? user.email_verified : true,
      createdAt: useDB ? user.created_at : user.createdAt
    });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;
