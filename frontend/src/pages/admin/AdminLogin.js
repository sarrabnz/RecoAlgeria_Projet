import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../../context/AdminContext';
import './AdminLogin.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAdmin();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Identifiants incorrects.');
    } finally { setLoading(false); }
  };

  return (
    <div className="al-root">
      <div className="al-grid" />
      <div className="al-glow al-glow--1" />
      <div className="al-glow al-glow--2" />
      <div className="al-glow al-glow--3" />

      <div className="al-card fade-in">
        {/* Header */}
        <div className="al-header">
          <div className="al-logo">
            <div className="al-logo-mark">
              <svg viewBox="0 0 32 32" width="22" height="22">
                <defs>
                  <linearGradient id="loginGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22c55e"/>
                    <stop offset="100%" stopColor="#16a34a"/>
                  </linearGradient>
                </defs>
                <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="rgba(34,197,94,0.15)" stroke="#22c55e" strokeWidth="1.5"/>
                <polygon points="16,7 24,11.5 24,20.5 16,25 8,20.5 8,11.5" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.35"/>
                <circle cx="16" cy="16" r="3.5" fill="url(#loginGrad)"/>
              </svg>
            </div>
            <span className="al-logo-text">Reco<em>Algeria</em></span>
          </div>
          <div className="al-badge">ADMIN PORTAL</div>
        </div>

        <h1 className="al-title">Connexion Administration</h1>
        <p className="al-sub">Accès réservé aux administrateurs autorisés de la plateforme.</p>

        <form className="al-form" onSubmit={submit}>
          <div className="al-field">
            <label className="al-label">Adresse email</label>
            <div className="al-input-wrap">
              <span className="al-input-icon">◎</span>
              <input
                className="al-input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@recsys-ai.io"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="al-field">
            <label className="al-label">Mot de passe</label>
            <div className="al-input-wrap">
              <span className="al-input-icon">🔑</span>
              <input
                className="al-input"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••••"
                autoComplete="current-password"
                required
              />
              <button type="button" className="al-toggle-pass" onClick={() => setShowPass(v => !v)}>
                {showPass ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          {error && (
            <div className="al-error">
              <span>⚠</span> {error}
            </div>
          )}

          <div className="al-divider"><span>CONNEXION SÉCURISÉE</span></div>

          <button className="al-btn" type="submit" disabled={loading}>
            {loading ? (
              <><span className="spin">◈</span> Authentification...</>
            ) : (
              <>→ Accéder au dashboard</>
            )}
          </button>
        </form>

        <div className="al-footer-note">
          🔐 TLS 1.3 · JWT 8h · Chiffrement AES-256
        </div>
      </div>
    </div>
  );
}
