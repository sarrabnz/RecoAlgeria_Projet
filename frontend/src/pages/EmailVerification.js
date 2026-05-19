import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Brain, CheckCircle, XCircle, Loader, Mail, ArrowRight, RefreshCw } from 'lucide-react';
import api from '../hooks/useApi';

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [status, setStatus] = useState('verifying'); // verifying | success | error | already
  const [resendEmail, setResendEmail] = useState('');
  const [resendStatus, setResendStatus] = useState('idle'); // idle | loading | sent | error

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    const verify = async () => {
      try {
        await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
      } catch (err) {
        const msg = err?.response?.data?.error || '';
        if (msg.toLowerCase().includes('déjà') || msg.toLowerCase().includes('already')) {
          setStatus('already');
        } else {
          setStatus('error');
        }
      }
    };
    verify();
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!resendEmail) return;
    setResendStatus('loading');
    try {
      await api.post('/auth/resend-verification', { email: resendEmail });
      setResendStatus('sent');
    } catch {
      setResendStatus('error');
    }
  };

  const stateConfig = {
    verifying: {
      icon: <Loader size={40} color="#8b5cf6" style={{ animation: 'spin 1s linear infinite' }} />,
      bg: 'rgba(139,92,246,0.1)',
      border: 'rgba(139,92,246,0.25)',
      title: 'Vérification en cours…',
      desc: 'Nous confirmons votre adresse email. Cela ne prend qu\'un instant.',
    },
    success: {
      icon: <CheckCircle size={40} color="#10b981" />,
      bg: 'rgba(16,185,129,0.1)',
      border: 'rgba(16,185,129,0.25)',
      title: 'Email vérifié !',
      desc: 'Votre adresse email a été confirmée avec succès. Votre compte est maintenant actif.',
    },
    already: {
      icon: <CheckCircle size={40} color="#14b8a6" />,
      bg: 'rgba(20,184,166,0.1)',
      border: 'rgba(20,184,166,0.25)',
      title: 'Déjà vérifié',
      desc: 'Votre email a déjà été confirmé. Vous pouvez vous connecter directement.',
    },
    error: {
      icon: <XCircle size={40} color="#ef4444" />,
      bg: 'rgba(239,68,68,0.1)',
      border: 'rgba(239,68,68,0.25)',
      title: 'Lien invalide',
      desc: 'Ce lien de vérification est expiré ou invalide. Demandez un nouveau lien ci-dessous.',
    },
  };

  const cfg = stateConfig[status];

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0a0f', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Inter, sans-serif', padding: '24px', position: 'relative', overflow: 'hidden'
    }}>
      {/* Orbs */}
      <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(139,92,246,.1),transparent 70%)', top: '-120px', right: '-120px', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(20,184,166,.07),transparent 70%)', bottom: '-80px', left: '-80px', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '460px', position: 'relative', zIndex: 1 }}>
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

        {/* Card principale */}
        <div style={{
          background: 'rgba(19,19,31,0.9)', border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '20px', padding: '40px', backdropFilter: 'blur(20px)',
          textAlign: 'center', marginBottom: '20px'
        }}>
          {/* Icône de statut */}
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%',
            background: cfg.bg, border: `1px solid ${cfg.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px'
          }}>
            {cfg.icon}
          </div>

          <h1 style={{
            fontFamily: 'Syne, sans-serif', fontSize: '1.7rem', fontWeight: 800,
            color: '#f1f5f9', marginBottom: '12px'
          }}>
            {cfg.title}
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '28px' }}>
            {cfg.desc}
          </p>

          {(status === 'success' || status === 'already') && (
            <button
              onClick={() => navigate('/')}
              style={{
                width: '100%', padding: '13px', borderRadius: '12px',
                background: 'linear-gradient(135deg,#8b5cf6,#6d28d9)',
                color: '#fff', fontWeight: 700, fontSize: '1rem',
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                transition: 'transform 0.2s, box-shadow 0.2s',
                boxShadow: '0 4px 15px rgba(139,92,246,0.3)'
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(139,92,246,0.45)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(139,92,246,0.3)'; }}
            >
              Se connecter
              <ArrowRight size={18} />
            </button>
          )}
        </div>

        {/* Panneau renvoi email (visible si erreur ou sans token) */}
        {status === 'error' && (
          <div style={{
            background: 'rgba(19,19,31,0.9)', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '16px', padding: '28px', backdropFilter: 'blur(20px)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <Mail size={18} color="#8b5cf6" />
              <h3 style={{ color: '#f1f5f9', fontWeight: 600, fontSize: '1rem' }}>Recevoir un nouveau lien</h3>
            </div>

            {resendStatus === 'sent' ? (
              <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px', padding: '12px 16px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                <CheckCircle size={16} color="#10b981" />
                <span style={{ color: '#10b981', fontSize: '0.875rem' }}>Email envoyé ! Vérifiez votre boîte de réception.</span>
              </div>
            ) : (
              <form onSubmit={handleResend}>
                <div style={{ position: 'relative', marginBottom: '12px' }}>
                  <Mail size={16} color="#475569" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={e => setResendEmail(e.target.value)}
                    placeholder="votre@email.com"
                    required
                    style={{
                      width: '100%', padding: '12px 14px 12px 40px', borderRadius: '10px',
                      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
                      color: '#f1f5f9', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box'
                    }}
                    onFocus={e => e.target.style.borderColor = 'rgba(139,92,246,0.5)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  />
                </div>
                <button
                  type="submit"
                  disabled={resendStatus === 'loading'}
                  style={{
                    width: '100%', padding: '11px', borderRadius: '10px',
                    background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)',
                    color: '#a78bfa', fontWeight: 600, fontSize: '0.9rem',
                    cursor: resendStatus === 'loading' ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { if (resendStatus !== 'loading') e.currentTarget.style.background = 'rgba(139,92,246,0.25)'; }}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(139,92,246,0.15)'}
                >
                  {resendStatus === 'loading' ? (
                    <><div style={{ width: '14px', height: '14px', border: '2px solid rgba(167,139,250,0.3)', borderTopColor: '#a78bfa', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> Envoi…</>
                  ) : (
                    <><RefreshCw size={15} /> Renvoyer le lien</>
                  )}
                </button>
                {resendStatus === 'error' && <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '8px', textAlign: 'center' }}>Erreur lors de l'envoi. Réessayez.</p>}
              </form>
            )}
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap');
        input::placeholder { color: #475569; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
