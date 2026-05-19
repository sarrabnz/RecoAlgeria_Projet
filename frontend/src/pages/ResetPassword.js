import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Brain, Lock, Eye, EyeOff, CheckCircle, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import api from '../hooks/useApi';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMsg('Lien invalide ou expiré. Veuillez demander un nouveau lien de réinitialisation.');
    }
  }, [token]);

  const strength = () => {
    if (!password) return 0;
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  };
  const strengthLevel = strength();
  const strengthLabel = ['', 'Faible', 'Moyen', 'Bon', 'Fort'][strengthLevel];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#14b8a6', '#10b981'][strengthLevel];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setErrorMsg('Les mots de passe ne correspondent pas.');
      return;
    }
    if (strengthLevel < 2) {
      setErrorMsg('Choisissez un mot de passe plus solide (min. 8 caractères, majuscule, chiffre).');
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err?.response?.data?.error || 'Lien expiré ou invalide. Recommencez depuis "Mot de passe oublié".');
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0a0f', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Inter, sans-serif', padding: '24px', position: 'relative', overflow: 'hidden'
    }}>
      {/* Orbs décoratifs */}
      <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(139,92,246,.12),transparent 70%)', top: '-120px', left: '-120px', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(20,184,166,.08),transparent 70%)', bottom: '-80px', right: '-80px', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg,#8b5cf6,#6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Brain size={22} color="#fff" />
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.3rem', color: '#f1f5f9' }}>
              RecSys<span style={{ color: '#8b5cf6' }}>AI</span>
            </span>
          </a>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(19,19,31,0.9)', border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '20px', padding: '40px', backdropFilter: 'blur(20px)'
        }}>
          {status === 'success' ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                <CheckCircle size={36} color="#10b981" />
              </div>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', marginBottom: '12px' }}>
                Mot de passe mis à jour !
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '32px', lineHeight: 1.6 }}>
                Votre mot de passe a été modifié avec succès. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
              </p>
              <button
                onClick={() => navigate('/')}
                style={{
                  width: '100%', padding: '13px', borderRadius: '12px',
                  background: 'linear-gradient(135deg,#8b5cf6,#6d28d9)',
                  color: '#fff', fontWeight: 700, fontSize: '1rem',
                  border: 'none', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', gap: '8px'
                }}
              >
                <ShieldCheck size={18} />
                Se connecter
              </button>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', marginBottom: '8px' }}>
                  Nouveau mot de passe
                </h1>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.5 }}>
                  Choisissez un mot de passe sécurisé pour protéger votre compte.
                </p>
              </div>

              {(status === 'error' && errorMsg) && (
                <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <AlertCircle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ color: '#ef4444', fontSize: '0.875rem', lineHeight: 1.5 }}>{errorMsg}</span>
                </div>
              )}

              {status !== 'error' || token ? (
                <form onSubmit={handleSubmit}>
                  {/* Champ mot de passe */}
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500, marginBottom: '8px' }}>
                      Nouveau mot de passe
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={16} color="#475569" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type={showPwd ? 'text' : 'password'}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Minimum 8 caractères"
                        required
                        style={{
                          width: '100%', padding: '12px 44px', borderRadius: '10px',
                          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
                          color: '#f1f5f9', fontSize: '0.95rem', outline: 'none', boxSizing: 'border-box',
                          transition: 'border-color 0.2s'
                        }}
                        onFocus={e => e.target.style.borderColor = 'rgba(139,92,246,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd(v => !v)}
                        style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 0 }}
                      >
                        {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {/* Barre de force */}
                    {password && (
                      <div style={{ marginTop: '8px' }}>
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                          {[1, 2, 3, 4].map(i => (
                            <div key={i} style={{
                              flex: 1, height: '3px', borderRadius: '2px',
                              background: i <= strengthLevel ? strengthColor : 'rgba(255,255,255,0.1)',
                              transition: 'background 0.3s'
                            }} />
                          ))}
                        </div>
                        <span style={{ fontSize: '0.78rem', color: strengthColor }}>{strengthLabel}</span>
                      </div>
                    )}
                  </div>

                  {/* Confirmation */}
                  <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500, marginBottom: '8px' }}>
                      Confirmer le mot de passe
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={16} color="#475569" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={confirm}
                        onChange={e => { setConfirm(e.target.value); setErrorMsg(''); }}
                        placeholder="Répétez votre mot de passe"
                        required
                        style={{
                          width: '100%', padding: '12px 44px', borderRadius: '10px',
                          background: 'rgba(255,255,255,0.04)',
                          border: `1px solid ${confirm && confirm !== password ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.1)'}`,
                          color: '#f1f5f9', fontSize: '0.95rem', outline: 'none', boxSizing: 'border-box'
                        }}
                        onFocus={e => { if (!confirm || confirm === password) e.target.style.borderColor = 'rgba(139,92,246,0.5)'; }}
                        onBlur={e => { e.target.style.borderColor = confirm && confirm !== password ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.1)'; }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(v => !v)}
                        style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 0 }}
                      >
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {confirm && confirm !== password && (
                      <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '4px' }}>Les mots de passe ne correspondent pas</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'loading' || !token}
                    style={{
                      width: '100%', padding: '13px', borderRadius: '12px',
                      background: status === 'loading' ? 'rgba(139,92,246,0.5)' : 'linear-gradient(135deg,#8b5cf6,#6d28d9)',
                      color: '#fff', fontWeight: 700, fontSize: '1rem',
                      border: 'none', cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                    }}
                  >
                    {status === 'loading' ? (
                      <>
                        <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                        Réinitialisation…
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={18} />
                        Enregistrer le mot de passe
                      </>
                    )}
                  </button>
                </form>
              ) : null}

              <div style={{ textAlign: 'center', marginTop: '24px' }}>
                <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#8b5cf6', fontSize: '0.875rem', textDecoration: 'none', fontWeight: 500 }}>
                  <ArrowLeft size={14} />
                  Retour à l'accueil
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');
        input::placeholder { color: #475569; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
