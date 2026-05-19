import React, { useState } from 'react';
import api from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import './SubscriptionModal.css';

/* RecoAlgeria Logo SVG */
function Logo() {
  return (
    <svg viewBox="0 0 36 36" width="22" height="22" style={{flexShrink:0}}>
      <defs>
        <linearGradient id="subLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e"/>
          <stop offset="100%" stopColor="#16a34a"/>
        </linearGradient>
      </defs>
      <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="url(#subLogoGrad)" opacity="0.15"/>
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

const PLANS = [
  { key: 'starter', name: 'Starter', price: 'Gratuit', period: '', desc: 'Idéal pour tester votre cas d\'usage', features: ['500 req. API / mois', '1 modèle personnalisé', 'Support email'] },
  { key: 'pro', name: 'Pro', price: '15 000', period: 'DA/mois', desc: 'Pour scaler rapidement', features: ['50 000 req. API / mois', '5 modèles personnalisés', 'Support 24/7', 'Réentraînements illimités'], badge: 'Populaire' },
  { key: 'enterprise', name: 'Entreprise', price: 'Sur devis', period: '', desc: 'Infrastructure dédiée', features: ['Requêtes illimitées', 'GPU dédié', 'SLA 99.9%', 'On-premise'] },
];

function formatCard(val) {
  return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}
function formatExpiry(val) {
  const clean = val.replace(/\D/g, '').slice(0, 4);
  if (clean.length >= 3) return clean.slice(0,2) + '/' + clean.slice(2);
  return clean;
}

export default function SubscriptionModal({ onClose, onSuccess }) {
  const [step, setStep] = useState(1); // 1 = plan, 2 = card
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { refreshUser } = useAuth();

  const handleCard = (e) => {
    const { name, value } = e.target;
    if (name === 'number') setCard(c => ({ ...c, number: formatCard(value) }));
    else if (name === 'expiry') setCard(c => ({ ...c, expiry: formatExpiry(value) }));
    else if (name === 'cvv') setCard(c => ({ ...c, cvv: value.replace(/\D/g, '').slice(0, 4) }));
    else setCard(c => ({ ...c, [name]: value }));
  };

  const subscribe = async () => {
    setError('');
    if (!card.number || !card.name || !card.expiry || !card.cvv) {
      setError('Veuillez remplir tous les champs de la carte.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/subscription/subscribe', {
        plan: selectedPlan,
        cardNumber: card.number,
        cardName: card.name,
        cardExpiry: card.expiry,
        cardCvv: card.cvv,
      });
      await refreshUser();
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la souscription.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sub-modal fade-in">
        <button className="modal__close" onClick={onClose}>✕</button>
        <div className="sub-modal__header">
          <div className="modal__logo"><Logo /> Reco<span className="acc">Algeria</span></div>
          <div className="sub-steps">
            <div className={`sub-step ${step >= 1 ? 'active' : ''}`}><span>1</span> Choisir un plan</div>
            <div className="sub-step-line" />
            <div className={`sub-step ${step >= 2 ? 'active' : ''}`}><span>2</span> Paiement</div>
          </div>
        </div>

        {step === 1 && (
          <div className="fade-in">
            <h3 className="sub-modal__title">Choisissez votre offre</h3>
            <div className="plans-grid">
              {PLANS.map(p => (
                <div key={p.key} className={`plan-card ${selectedPlan === p.key ? 'plan-card--selected' : ''} ${p.key === 'pro' ? 'plan-card--highlight' : ''}`}
                  onClick={() => setSelectedPlan(p.key)}>
                  {p.badge && <div className="plan-badge">{p.badge}</div>}
                  <div className="plan-radio"><div className={selectedPlan === p.key ? 'plan-radio-dot' : ''} /></div>
                  <div className="plan-name">{p.name}</div>
                  <div className="plan-price">{p.price}<span>{p.period}</span></div>
                  <div className="plan-desc">{p.desc}</div>
                  <ul className="plan-features">{p.features.map((f, i) => <li key={i}>✓ {f}</li>)}</ul>
                </div>
              ))}
            </div>
            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 20 }} onClick={() => setStep(2)}>
              Continuer →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="fade-in">
            <h3 className="sub-modal__title">Informations de paiement</h3>
            <div className="plan-summary">
              <span>Plan sélectionné :</span>
              <strong>{PLANS.find(p => p.key === selectedPlan)?.name} — {PLANS.find(p => p.key === selectedPlan)?.price}{PLANS.find(p => p.key === selectedPlan)?.period}</strong>
              <button onClick={() => setStep(1)} className="btn-outline" style={{ padding: '4px 12px', fontSize: '0.8rem' }}>Modifier</button>
            </div>

            <div className="card-form">
              <div className="form-group">
                <label className="label">Numéro de carte</label>
                <div className="card-input-wrap">
                  <input className="input-field" name="number" value={card.number} onChange={handleCard} placeholder="1234 5678 9012 3456" />
                  <span className="card-icon">💳</span>
                </div>
              </div>
              <div className="form-group">
                <label className="label">Nom sur la carte</label>
                <input className="input-field" name="name" value={card.name} onChange={handleCard} placeholder="Jean Dupont" />
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="label">Date d'expiration</label>
                  <input className="input-field" name="expiry" value={card.expiry} onChange={handleCard} placeholder="MM/AA" />
                </div>
                <div className="form-group">
                  <label className="label">CVV</label>
                  <input className="input-field" name="cvv" value={card.cvv} onChange={handleCard} placeholder="123" type="password" />
                </div>
              </div>
            </div>

            <div className="secure-note">🔐 Paiement sécurisé — Chiffrement TLS 1.3</div>
            {error && <p className="error-msg">{error}</p>}

            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} onClick={subscribe} disabled={loading}>
              {loading ? <><span className="spin">◈</span> Traitement...</> : `S'abonner — ${PLANS.find(p => p.key === selectedPlan)?.price}${PLANS.find(p => p.key === selectedPlan)?.period}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
