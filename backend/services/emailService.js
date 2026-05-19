// services/emailService.js — RecSys AI v5
const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.warn('⚠️  Gmail non configuré — emails simulés. Configurer GMAIL_USER et GMAIL_APP_PASSWORD dans .env');
    return null;
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
};

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const FROM = (transporter) => `"RecSys AI" <${process.env.GMAIL_USER}>`;

// ─── Email de vérification à l'inscription ───────────────────
const sendVerificationEmail = async ({ clientEmail, clientName, token }) => {
  const transporter = createTransporter();
  const verifyUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/verify-email/${token}`;

  if (!transporter) {
    console.log(`[EMAIL SIMULÉ] Vérification → ${clientEmail} | URL: ${verifyUrl}`);
    return { simulated: true };
  }

  const html = buildEmailHtml({
    title: '✅ Vérifiez votre adresse email',
    preheader: 'Confirmez votre inscription à RecSys AI',
    body: `
      <p style="margin:0 0 16px">Bonjour <strong>${clientName}</strong>,</p>
      <p style="margin:0 0 24px;color:#94a3b8">Merci de vous être inscrit sur RecSys AI. 
      Cliquez sur le bouton ci-dessous pour vérifier votre adresse email et activer votre compte.</p>
      <div style="text-align:center;margin:28px 0">
        <a href="${verifyUrl}" style="${CTAStyle('#6366f1')}">✉️ Vérifier mon email</a>
      </div>
      <p style="margin:24px 0 0;font-size:0.8rem;color:#475569">
        Ce lien expire dans <strong>24 heures</strong>. 
        Si vous n'avez pas créé de compte, ignorez cet email.
      </p>`,
  });

  await transporter.sendMail({ from: FROM(transporter), to: clientEmail, subject: '✅ Vérifiez votre email — RecSys AI', html });
  console.log(`✉️  Email de vérification envoyé à ${clientEmail}`);
  return { sent: true };
};

// ─── Email de réinitialisation de mot de passe ───────────────
const sendPasswordResetEmail = async ({ clientEmail, clientName, token }) => {
  const transporter = createTransporter();
  const resetUrl = `${FRONTEND_URL}/reset-password?token=${token}`;

  if (!transporter) {
    console.log(`[EMAIL SIMULÉ] Reset mot de passe → ${clientEmail} | URL: ${resetUrl}`);
    return { simulated: true };
  }

  const html = buildEmailHtml({
    title: '🔑 Réinitialisation de mot de passe',
    preheader: 'Réinitialisez votre mot de passe RecSys AI',
    body: `
      <p style="margin:0 0 16px">Bonjour <strong>${clientName}</strong>,</p>
      <p style="margin:0 0 24px;color:#94a3b8">Vous avez demandé à réinitialiser votre mot de passe. 
      Cliquez ci-dessous pour choisir un nouveau mot de passe.</p>
      <div style="text-align:center;margin:28px 0">
        <a href="${resetUrl}" style="${CTAStyle('#4f46e5')}">🔑 Réinitialiser mon mot de passe</a>
      </div>
      <p style="margin:24px 0 0;font-size:0.8rem;color:#475569">
        Ce lien expire dans <strong>1 heure</strong>. 
        Si vous n'avez pas fait cette demande, ignorez cet email — votre mot de passe reste inchangé.
      </p>`,
  });

  await transporter.sendMail({ from: FROM(transporter), to: clientEmail, subject: '🔑 Réinitialisation de mot de passe — RecSys AI', html });
  console.log(`✉️  Email reset envoyé à ${clientEmail}`);
  return { sent: true };
};

// ─── Email résultats API ──────────────────────────────────────
const sendResultsEmail = async ({ clientEmail, clientName, apiKey, endpoint, metrics, customMessage }) => {
  const transporter = createTransporter();

  const metricsHtml = metrics ? `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:20px 0">
      ${[
        { label:'Hit@10',  val:(metrics.hitAt10*100).toFixed(1)+'%',   color:'#6366f1' },
        { label:'NDCG@10', val:(metrics.ndcgAt10*100).toFixed(1)+'%',  color:'#14b8a6' },
        { label:'MAP@10',  val:(metrics.mapAt10*100).toFixed(1)+'%',   color:'#f59e0b' },
        { label:'Coverage',val:(metrics.coverage*100).toFixed(1)+'%',  color:'#6366f1' },
        { label:'Diversity',val:(metrics.diversity*100).toFixed(1)+'%',color:'#14b8a6' },
        { label:'Latence', val:metrics.latencyMs+'ms',                 color:'#f59e0b' },
      ].map(m => `
        <div style="background:#1a1a2e;border:1px solid #2d2d4e;border-radius:8px;padding:14px;text-align:center">
          <div style="font-size:1.3rem;font-weight:800;color:${m.color}">${m.val}</div>
          <div style="font-size:0.75rem;color:#94a3b8;margin-top:4px;text-transform:uppercase;letter-spacing:.05em">${m.label}</div>
        </div>`).join('')}
    </div>` : '<p style="color:#475569">Métriques non disponibles.</p>';

  if (!transporter) {
    console.log(`[EMAIL SIMULÉ] Résultats → ${clientEmail}`);
    return { simulated: true };
  }

  const html = buildEmailHtml({
    title: '🎉 Votre API est prête !',
    preheader: `${clientName}, vos modèles ont été entraînés avec succès`,
    body: `
      <p style="margin:0 0 8px">Bonjour <strong>${clientName}</strong>,</p>
      <p style="margin:0 0 24px;color:#94a3b8">Vos modèles ont été entraînés avec succès. Votre API est prête à l'emploi.</p>
      ${customMessage ? `<div style="background:rgba(99,102,241,.1);border:1px solid rgba(99,102,241,.25);border-radius:10px;padding:16px 20px;margin-bottom:24px"><p style="margin:0 0 6px;font-size:.8rem;color:#a5b4fc">💬 Message de l'équipe :</p><p style="margin:0;color:#e2e8f0">${customMessage}</p></div>` : ''}
      <h3 style="font-size:.9rem;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;margin:24px 0 12px">📊 Métriques</h3>
      ${metricsHtml}
      <h3 style="font-size:.9rem;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;margin:24px 0 10px">🔑 Clé API</h3>
      <div style="background:#0a0a0f;border:1px solid rgba(255,255,255,.08);border-radius:8px;padding:14px 16px;margin-bottom:16px">
        <code style="font-family:monospace;font-size:.85rem;color:#818cf8;word-break:break-all">${apiKey}</code>
      </div>
      <h3 style="font-size:.9rem;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;margin:16px 0 10px">🌐 Endpoint</h3>
      <div style="background:#0a0a0f;border:1px solid rgba(255,255,255,.08);border-radius:8px;padding:14px 16px;margin-bottom:24px">
        <code style="font-family:monospace;font-size:.85rem;color:#2dd4bf;word-break:break-all">${endpoint}</code>
      </div>
      <div style="text-align:center;margin:28px 0">
        <a href="${FRONTEND_URL}/dashboard" style="${CTAStyle('#6366f1')}">→ Accéder à mon dashboard</a>
      </div>`,
  });

  const info = await transporter.sendMail({
    from: FROM(transporter),
    to: clientEmail,
    subject: `✅ Votre API RecSys AI est prête — ${clientName}`,
    html,
  });
  console.log(`✉️  Email résultats envoyé à ${clientEmail}: ${info.messageId}`);
  return { sent: true, messageId: info.messageId };
};

// ─── Email notification générique ────────────────────────────
const sendNotificationEmail = async ({ clientEmail, clientName, subject, message }) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[EMAIL SIMULÉ] Notif → ${clientEmail}: ${subject}`);
    return { simulated: true };
  }

  const html = buildEmailHtml({
    title: subject,
    preheader: subject,
    body: `
      <p style="margin:0 0 16px">Bonjour <strong>${clientName}</strong>,</p>
      <div style="background:rgba(99,102,241,.08);border-left:3px solid #6366f1;padding:16px 20px;border-radius:0 10px 10px 0;margin:20px 0;font-size:.95rem;line-height:1.6">${message}</div>
      <div style="text-align:center;margin:24px 0">
        <a href="${FRONTEND_URL}/dashboard" style="${CTAStyle('#6366f1')}">→ Mon dashboard</a>
      </div>`,
  });

  await transporter.sendMail({ from: FROM(transporter), to: clientEmail, subject, html });
  return { sent: true };
};

// ─── Helpers ─────────────────────────────────────────────────
const CTAStyle = (bg) =>
  `display:inline-block;background:linear-gradient(135deg,${bg},${bg}dd);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:1rem;box-shadow:0 4px 20px ${bg}66`;

const buildEmailHtml = ({ title, preheader, body }) => `
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title></head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:'Segoe UI',Arial,sans-serif;color:#e2e8f0">
  <div style="display:none;max-height:0;overflow:hidden">${preheader}</div>
  <div style="max-width:600px;margin:40px auto;background:#0f0f1a;border:1px solid rgba(99,102,241,.2);border-radius:20px;overflow:hidden">
    <div style="background:linear-gradient(135deg,#6366f1,#4f46e5);padding:28px 36px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
        <span style="font-size:1.5rem">◈</span>
        <span style="font-size:1.15rem;font-weight:800;color:#fff">RecSys<span style="opacity:.8">AI</span></span>
      </div>
      <h1 style="margin:0;font-size:1.3rem;font-weight:800;color:#fff">${title}</h1>
    </div>
    <div style="padding:32px 36px">${body}</div>
    <div style="background:rgba(255,255,255,.02);border-top:1px solid rgba(255,255,255,.05);padding:20px 36px;text-align:center">
      <p style="margin:0;font-size:.75rem;color:#334155">
        © ${new Date().getFullYear()} RecSys AI — Université Badji Mokhtar Annaba<br>
        <a href="mailto:contact@recsys-ai.io" style="color:#6366f1">contact@recsys-ai.io</a>
      </p>
    </div>
  </div>
</body></html>`;

module.exports = { sendResultsEmail, sendNotificationEmail, sendVerificationEmail, sendPasswordResetEmail };
