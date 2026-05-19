import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, ArrowRight, Mail, Lock, User, Building2, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

/* RecoAlgeria Logo SVG */
function Logo() {
  return (
    <svg viewBox="0 0 36 36" width="22" height="22" style={{flexShrink:0}}>
      <defs>
        <linearGradient id="authLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e"/>
          <stop offset="100%" stopColor="#16a34a"/>
        </linearGradient>
      </defs>
      <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="url(#authLogoGrad)" opacity="0.15"/>
      <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="none" stroke="#22c55e" strokeWidth="1.5"/>
      <polygon points="18,8 26,12.5 26,22.5 18,27 10,22.5 10,12.5" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.4"/>
      <circle cx="18" cy="17" r="3.5" fill="#22c55e"/>
      <line x1="18" y1="10" x2="18" y2="13" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
      <line x1="18" y1="21" x2="18" y2="24" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
      <line x1="11.5" y1="13.5" x2="14" y2="15" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
      <line x1="22" y1="19" x2="24.5" y2="20.5" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
      <line x1="24.5" y1="13.5" x2="22" y2="15" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
      <line x1="14" y1="19" x2="11.5" y2="20.5" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
    </svg>
  );
}
import './AuthModal.css';

const MODES = { LOGIN: 'login', REGISTER: 'register', FORGOT: 'forgot', VERIFY: 'verify', RESET_SENT: 'reset_sent' };

export default function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState(MODES.LOGIN);
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', password:'', company:'', token:'' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register, forgotPassword } = useAuth();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const reset = (newMode) => { setMode(newMode); setError(''); setSuccess(''); };

  const submit = async () => {
    setError(''); setSuccess(''); setLoading(true);
    try {
      if (mode === MODES.LOGIN) {
        if (!form.email || !form.password) { setError('Email et mot de passe requis.'); return; }
        await login(form.email, form.password);
        onSuccess();
      } else if (mode === MODES.REGISTER) {
        if (!form.firstName || !form.lastName || !form.email || !form.password) {
          setError('Tous les champs obligatoires doivent être remplis.'); return;
        }
        if (form.password.length < 8) { setError('Le mot de passe doit faire au moins 8 caractères.'); return; }
        if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
          setError('Le mot de passe doit contenir au moins une majuscule et un chiffre.'); return;
        }
        await register(form);
        setMode(MODES.VERIFY);
        setSuccess('Compte créé ! Vérifiez votre email pour activer votre compte.');
      } else if (mode === MODES.FORGOT) {
        if (!form.email) { setError('Entrez votre adresse email.'); return; }
        await forgotPassword(form.email);
        setMode(MODES.RESET_SENT);
      }
    } catch (err) {
      if (!err.response && (err.code === 'ERR_NETWORK' || err.message === 'Network Error')) {
        setError('Impossible de contacter le serveur. Assurez-vous que le backend est démarré (cd backend && npm run dev).');
      } else {
        setError(err.response?.data?.error || err.message || 'Une erreur est survenue.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter') submit(); };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal fade-in" role="dialog" aria-modal="true">
        <button className="modal__close" onClick={onClose} aria-label="Fermer"><X size={18}/></button>

        <div className="modal__logo">
          <Logo />
          Reco<span className="acc">Algeria</span>
        </div>

        {/* TABS */}
        {(mode === MODES.LOGIN || mode === MODES.REGISTER) && (
          <div className="modal__tabs" role="tablist">
            <button role="tab" aria-selected={mode === MODES.LOGIN} className={mode === MODES.LOGIN ? 'active' : ''} onClick={() => reset(MODES.LOGIN)}>Se connecter</button>
            <button role="tab" aria-selected={mode === MODES.REGISTER} className={mode === MODES.REGISTER ? 'active' : ''} onClick={() => reset(MODES.REGISTER)}>S'inscrire</button>
          </div>
        )}

        <div className="modal__body">

          {/* ── FORGOT PASSWORD FORM ── */}
          {mode === MODES.FORGOT && (
            <>
              <div className="modal__header-info">
                <Mail size={28} className="modal__header-icon" />
                <h3>Mot de passe oublié ?</h3>
                <p>Entrez votre email pour recevoir un lien de réinitialisation.</p>
              </div>
              <div className="form-group">
                <label className="label"><Mail size={13}/>Email</label>
                <input className="input-field" name="email" type="email" value={form.email} onChange={handle} onKeyDown={handleKeyDown} placeholder="jean@example.com" autoFocus/>
              </div>
              {error && <div className="error-msg"><AlertCircle size={14}/>{error}</div>}
              <button className="btn-primary" onClick={submit} disabled={loading}>
                {loading ? <Loader2 size={16} className="spin-icon"/> : <Mail size={16}/>}
                {loading ? 'Envoi en cours…' : 'Envoyer le lien'}
              </button>
              <button className="modal__back-link" onClick={() => reset(MODES.LOGIN)}>← Retour à la connexion</button>
            </>
          )}

          {/* ── RESET EMAIL SENT ── */}
          {mode === MODES.RESET_SENT && (
            <div className="modal__confirm">
              <div className="confirm-icon confirm-icon--success"><Mail size={28}/></div>
              <h3>Email envoyé !</h3>
              <p>Un lien de réinitialisation a été envoyé à <strong>{form.email}</strong>. Vérifiez votre boîte de réception (et les spams).</p>
              <button className="btn-primary" onClick={() => reset(MODES.LOGIN)}>Retour à la connexion</button>
            </div>
          )}

          {/* ── EMAIL VERIFY PROMPT ── */}
          {mode === MODES.VERIFY && (
            <div className="modal__confirm">
              <div className="confirm-icon confirm-icon--teal"><CheckCircle2 size={28}/></div>
              <h3>Vérifiez votre email !</h3>
              <p>Un email de vérification a été envoyé à <strong>{form.email}</strong>. Cliquez sur le lien pour activer votre compte.</p>
              {success && <div className="success-msg"><CheckCircle2 size={14}/>{success}</div>}
              <button className="btn-primary" onClick={() => { reset(MODES.LOGIN); }}>Connexion</button>
            </div>
          )}

          {/* ── LOGIN FORM ── */}
          {mode === MODES.LOGIN && (
            <>
              <div className="form-group">
                <label className="label"><Mail size={13}/>Email *</label>
                <input className="input-field" name="email" type="email" value={form.email} onChange={handle} onKeyDown={handleKeyDown} placeholder="jean@example.com" autoComplete="email"/>
              </div>
              <div className="form-group">
                <div className="label-row">
                  <label className="label"><Lock size={13}/>Mot de passe *</label>
                  <button type="button" className="forgot-link" onClick={() => reset(MODES.FORGOT)}>Mot de passe oublié ?</button>
                </div>
                <input className="input-field" name="password" type="password" value={form.password} onChange={handle} onKeyDown={handleKeyDown} placeholder="••••••••" autoComplete="current-password"/>
              </div>
              {error && <div className="error-msg"><AlertCircle size={14}/>{error}</div>}
              <button className="btn-primary" onClick={submit} disabled={loading}>
                {loading ? <Loader2 size={16} className="spin-icon"/> : <ArrowRight size={16}/>}
                {loading ? 'Connexion…' : 'Se connecter'}
              </button>
              <p className="modal__switch">Pas encore de compte ? <button onClick={() => reset(MODES.REGISTER)}>S'inscrire gratuitement →</button></p>
            </>
          )}

          {/* ── REGISTER FORM ── */}
          {mode === MODES.REGISTER && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="label"><User size={13}/>Prénom *</label>
                  <input className="input-field" name="firstName" value={form.firstName} onChange={handle} placeholder="Jean" autoComplete="given-name"/>
                </div>
                <div className="form-group">
                  <label className="label"><User size={13}/>Nom *</label>
                  <input className="input-field" name="lastName" value={form.lastName} onChange={handle} placeholder="Dupont" autoComplete="family-name"/>
                </div>
              </div>
              <div className="form-group">
                <label className="label"><Building2 size={13}/>Entreprise</label>
                <input className="input-field" name="company" value={form.company} onChange={handle} placeholder="Votre société (optionnel)"/>
              </div>
              <div className="form-group">
                <label className="label"><Mail size={13}/>Email *</label>
                <input className="input-field" name="email" type="email" value={form.email} onChange={handle} placeholder="jean@example.com" autoComplete="email"/>
              </div>
              <div className="form-group">
                <label className="label"><Lock size={13}/>Mot de passe *</label>
                <input className="input-field" name="password" type="password" value={form.password} onChange={handle} onKeyDown={handleKeyDown} placeholder="Min. 8 car., 1 maj., 1 chiffre" autoComplete="new-password"/>
                <PasswordStrength password={form.password}/>
              </div>
              {error && <div className="error-msg"><AlertCircle size={14}/>{error}</div>}
              <button className="btn-primary" onClick={submit} disabled={loading}>
                {loading ? <Loader2 size={16} className="spin-icon"/> : <ArrowRight size={16}/>}
                {loading ? 'Création…' : 'Créer mon compte'}
              </button>
              <p className="modal__switch">Déjà inscrit ? <button onClick={() => reset(MODES.LOGIN)}>Se connecter →</button></p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function PasswordStrength({ password }) {
  const checks = [
    { ok: password.length >= 8, label: '8 caractères minimum' },
    { ok: /[A-Z]/.test(password), label: 'Une majuscule' },
    { ok: /[0-9]/.test(password), label: 'Un chiffre' },
  ];
  if (!password) return null;
  const score = checks.filter(c => c.ok).length;
  const levels = ['Faible', 'Moyen', 'Fort'];
  const colors = ['#ef4444', '#f59e0b', '#22c55e'];
  return (
    <div className="pwd-strength">
      <div className="pwd-strength__bars">
        {[0,1,2].map(i => (
          <div key={i} className="pwd-strength__bar" style={{ background: i < score ? colors[score-1] : 'rgba(255,255,255,0.08)' }}/>
        ))}
      </div>
      <span className="pwd-strength__label" style={{ color: score > 0 ? colors[score-1] : 'var(--c-muted)' }}>
        {score > 0 ? levels[score-1] : ''}
      </span>
    </div>
  );
}
