import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Key, Database, Code2, Zap, CheckCircle, Copy, Check,
  BookOpen, Terminal, Globe, Shield, ChevronDown,
  Rocket, ArrowRight, FileText, Menu, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/* ── Logo RecoAlgeria ── */
function Logo() {
  return (
    <svg viewBox="0 0 36 36" width="30" height="30" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="lgDoc" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="url(#lgDoc)" opacity="0.15" />
      <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="none" stroke="#22c55e" strokeWidth="1.5" />
      <polygon points="18,8 26,12.5 26,22.5 18,27 10,22.5 10,12.5" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.4" />
      <circle cx="18" cy="17" r="3.5" fill="#22c55e" />
      <line x1="18" y1="10" x2="18" y2="13" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <line x1="18" y1="21" x2="18" y2="24" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <line x1="11.5" y1="13.5" x2="14" y2="15" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <line x1="22" y1="19" x2="24.5" y2="20.5" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <line x1="24.5" y1="13.5" x2="22" y2="15" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <line x1="14" y1="19" x2="11.5" y2="20.5" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

const CODE_SAMPLES = {
  curl: `curl -X POST https://api.recoalgeria.dz/v1/recommend \\
  -H "Authorization: Bearer VOTRE_CLE_API" \\
  -H "Content-Type: application/json" \\
  -d '{
    "user_id": "utilisateur_123",
    "catalog_id": "VOTRE_CATALOG_ID",
    "limit": 10
  }'`,
  python: `import requests

response = requests.post(
    "https://api.recoalgeria.dz/v1/recommend",
    headers={
        "Authorization": "Bearer VOTRE_CLE_API",
        "Content-Type": "application/json"
    },
    json={
        "user_id": "utilisateur_123",
        "catalog_id": "VOTRE_CATALOG_ID",
        "limit": 10
    }
)

data = response.json()
recommandations = data["recommendations"]
print(recommandations)`,
  js: `const response = await fetch(
  "https://api.recoalgeria.dz/v1/recommend",
  {
    method: "POST",
    headers: {
      "Authorization": "Bearer VOTRE_CLE_API",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      user_id: "utilisateur_123",
      catalog_id: "VOTRE_CATALOG_ID",
      limit: 10
    })
  }
);

const { recommendations } = await response.json();
console.log(recommendations);`,
};

const STEPS = [
  {
    num: '01', icon: Globe, color: '#22c55e',
    title: 'Découvrez la plateforme & créez votre compte',
    desc: "Accédez au site web de RecoAlgeria et explorez les fonctionnalités via la page d'accueil. Créez votre compte en renseignant vos informations personnelles, stockées dans une base de données hautement sécurisée.",
    tip: "La création de compte est gratuite. Commencez avec l'offre Starter sans carte bancaire.",
  },
  {
    num: '02', icon: Key, color: '#3b82f6',
    title: 'Connectez-vous à votre espace personnel',
    desc: "Après inscription, connectez-vous à votre espace personnel sécurisé. Vous accédez à un environnement entièrement personnalisé basé sur votre profil, depuis lequel vous gérez toutes vos données.",
    tip: "Votre session est protégée par des tokens JWT sécurisés avec rotation automatique et logs d'accès complets.",
  },
  {
    num: '03', icon: Database, color: '#f59e0b',
    title: 'Importez vos données & sélectionnez votre abonnement',
    desc: "Téléversez vos jeux de données (datasets) depuis le tableau de bord, puis choisissez l'offre adaptée : Starter (gratuit), Pro (15 000 DA/mois) ou Entreprise (sur devis). Validez le paiement sécurisé pour activer votre accès.",
    tip: "Les données de paiement sont chiffrées. Votre dataset doit être structuré avec des identifiants uniques par item.",
  },
  {
    num: '04', icon: Zap, color: '#a78bfa',
    title: 'Traitement par notre pipeline IA hybride',
    desc: "Notre pipeline hybride SA-RL-Rec + GAN-SeqDiv traite automatiquement vos données et génère votre API de recommandation séquentielle personnalisée, accompagnée de métriques d'évaluation détaillées.",
    tip: "Le traitement est entièrement automatisé. Vous recevez une notification email et dans votre espace dès que l'API est prête.",
  },
  {
    num: '05', icon: Code2, color: '#22c55e',
    title: 'API personnalisée prête à intégrer',
    desc: "Recevez votre API de recommandation personnalisée dans votre espace personnel et par email. Intégrez-la en quelques lignes de code dans votre système grâce à notre documentation et aux métriques de performance fournies.",
    tip: "Ne partagez jamais votre clé API. En cas de compromission, régénérez-la immédiatement depuis votre tableau de bord.",
  },
  {
    num: '06', icon: CheckCircle, color: '#3b82f6',
    title: 'Suivez vos performances depuis le tableau de bord',
    desc: "Consultez en temps réel votre tableau de bord analytique : métriques de performance, état et durée restante de l'abonnement. En cas de besoin, contactez l'administrateur ou déconnectez-vous à tout moment.",
    tip: "Plus vous envoyez d'interactions utilisateur, plus les recommandations deviennent précises et personnalisées.",
  },
]
const FAQS = [
  { q: 'Combien de temps pour que les recommandations s\'améliorent ?', a: 'Les premières améliorations notables apparaissent après environ 50 à 100 interactions par utilisateur. Le modèle se perfectionne continuellement avec chaque nouvel événement reçu.' },
  { q: 'Quelle est la limite de requêtes par plan ?', a: 'Le plan Starter inclut 500 appels/mois. Le plan Pro offre 50 000 appels/mois avec analytics avancés. Le plan Entreprise est illimité avec SLA dédié.' },
  { q: 'Comment fonctionne le modèle hybride ?', a: 'RecoAlgeria combine le filtrage collaboratif (comportements similaires entre utilisateurs) et le filtrage basé sur le contenu (caractéristiques des items). Cette fusion produit des recommandations plus pertinentes et diversifiées.' },
  { q: 'Mes données restent-elles en Algérie ?', a: 'Oui, absolument. Toutes les données sont hébergées sur le territoire algérien, conformément aux exigences légales locales. Vos données ne quittent jamais le pays.' },
  { q: 'Puis-je tester sans abonnement payant ?', a: 'Oui. Le plan Starter est gratuit avec 500 appels/mois, suffisant pour intégrer et tester RecoAlgeria dans un environnement de développement.' },
];

function CodeBlock({ code, lang }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div style={{ borderRadius: '12px', background: 'rgba(10,21,18,0.9)', border: '1px solid rgba(34,197,94,0.15)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid rgba(34,197,94,0.1)', background: 'rgba(34,197,94,0.04)' }}>
        <span style={{ color: '#4ade80', fontSize: '0.75rem', fontFamily: 'JetBrains Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{lang}</span>
        <button onClick={copy} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#22c55e' : '#6b7280', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', transition: 'color 0.2s' }}>
          {copied ? <><Check size={13} /> Copié !</> : <><Copy size={13} /> Copier</>}
        </button>
      </div>
      <pre style={{ padding: '20px', margin: 0, fontSize: '0.82rem', lineHeight: 1.7, color: '#4ade80', overflowX: 'auto', fontFamily: "'JetBrains Mono', monospace" }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid rgba(34,197,94,0.08)' }}>
      <button onClick={() => setOpen(v => !v)} style={{ width: '100%', padding: '18px 0', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', color: '#f0fdf4', fontFamily: 'Outfit, sans-serif', textAlign: 'left' }}>
        <span style={{ fontWeight: 500, fontSize: '0.95rem', lineHeight: 1.5 }}>{q}</span>
        <div style={{ flexShrink: 0, transition: 'transform 0.25s', transform: open ? 'rotate(180deg)' : 'none' }}>
          <ChevronDown size={18} color="#22c55e" />
        </div>
      </button>
      {open && <div style={{ paddingBottom: '18px', color: '#9ca3af', fontSize: '0.9rem', lineHeight: 1.7 }}>{a}</div>}
    </div>
  );
}

export default function Documentation() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('curl');
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div style={{ minHeight: '100vh', background: '#020a07', color: '#f0fdf4', fontFamily: 'Outfit, sans-serif' }}>

      {/* ── Navbar ── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid rgba(34,197,94,0.1)', background: 'rgba(2,10,7,0.92)', backdropFilter: 'blur(18px)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '9px', textDecoration: 'none', fontWeight: 700, fontSize: '1.1rem', color: '#f0fdf4' }}>
            <Logo />
            Reco<span style={{ color: '#4ade80' }}>Algeria</span>
          </a>

          {/* Desktop nav */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {[['#fonctionnalites','Fonctionnalités'],['#etapes','Démarrage'],['#endpoints','API'],['#faq','FAQ']].map(([href, label]) => (
              <a key={href} href={href} style={{ color: '#9ca3af', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none', padding: '7px 12px', borderRadius: '8px', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.color = '#f0fdf4'; e.currentTarget.style.background = 'rgba(34,197,94,0.07)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = '#9ca3af'; e.currentTarget.style.background = 'none'; }}>
                {label}
              </a>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <BookOpen size={13} color="#22c55e" />
              <span style={{ color: '#22c55e', fontSize: '0.78rem', fontWeight: 600 }}>Documentation</span>
            </div>
            <button onClick={() => navigate(user ? '/dashboard' : '/')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '9px', background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: '#fff', border: 'none', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.875rem', boxShadow: '0 2px 12px rgba(34,197,94,0.3)', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(34,197,94,0.45)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(34,197,94,0.3)'; }}>
              {user ? 'Dashboard' : 'Commencer'} <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '64px 32px' }}>

        {/* ── Hero ── */}
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '100px', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', marginBottom: '24px' }}>
            <Rocket size={13} color="#22c55e" />
            <span style={{ color: '#4ade80', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Guide de démarrage</span>
          </div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 800, marginBottom: '16px', lineHeight: 1.15, color: '#f0fdf4' }}>
            Intégrez RecoAlgeria<br />
            <span style={{ background: 'linear-gradient(135deg,#22c55e,#4ade80)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>en quelques minutes</span>
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '1.05rem', maxWidth: '520px', margin: '0 auto 32px', lineHeight: 1.7 }}>
            De l'inscription au premier appel API, suivez ce guide pour intégrer la recommandation intelligente algérienne dans votre application.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#etapes" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '10px', background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem', boxShadow: '0 4px 16px rgba(34,197,94,0.3)' }}>
              <Terminal size={16} /> Voir les étapes
            </a>
            <a href="#endpoints" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '10px', background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)', color: '#4ade80', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>
              <Globe size={16} /> Référence API
            </a>
          </div>
        </div>

        {/* ── Étapes ── */}
        <section id="etapes" style={{ marginBottom: '80px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Terminal size={18} color="#22c55e" />
            </div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.4rem', fontWeight: 800, color: '#f0fdf4' }}>Démarrage rapide</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {STEPS.map((step, i) => (
              <div key={i} style={{ background: 'rgba(10,21,18,0.8)', border: '1px solid rgba(34,197,94,0.1)', borderRadius: '16px', padding: '28px', display: 'flex', gap: '20px', transition: 'border-color 0.2s, background 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${step.color}40`; e.currentTarget.style.background = 'rgba(10,21,18,1)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(34,197,94,0.1)'; e.currentTarget.style.background = 'rgba(10,21,18,0.8)'; }}>
                <div style={{ flexShrink: 0 }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${step.color}12`, border: `1px solid ${step.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <step.icon size={22} color={step.color} />
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', fontWeight: 700, color: step.color, letterSpacing: '0.1em' }}>ÉTAPE {step.num}</span>
                    <h3 style={{ color: '#f0fdf4', fontWeight: 700, fontSize: '1rem', fontFamily: 'Outfit, sans-serif' }}>{step.title}</h3>
                  </div>
                  <p style={{ color: '#9ca3af', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '12px' }}>{step.desc}</p>
                  <div style={{ background: `${step.color}08`, border: `1px solid ${step.color}20`, borderRadius: '8px', padding: '10px 14px', display: 'flex', gap: '8px' }}>
                    <CheckCircle size={14} color={step.color} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: '#6b7280', fontSize: '0.82rem', lineHeight: 1.5 }}>{step.tip}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Exemples de code ── */}
        <section id="fonctionnalites" style={{ marginBottom: '80px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Code2 size={18} color="#3b82f6" />
            </div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.4rem', fontWeight: 800, color: '#f0fdf4' }}>Exemples d'intégration</h2>
          </div>
          <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '24px', paddingLeft: '46px' }}>Premier appel à l'API de recommandation RecoAlgeria :</p>

          <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: 'rgba(10,21,18,0.8)', borderRadius: '10px', padding: '4px', width: 'fit-content', border: '1px solid rgba(34,197,94,0.1)' }}>
            {[['curl', 'cURL'], ['python', 'Python'], ['js', 'JavaScript']].map(([key, label]) => (
              <button key={key} onClick={() => setActiveTab(key)} style={{ padding: '7px 18px', borderRadius: '7px', border: 'none', cursor: 'pointer', background: activeTab === key ? 'rgba(34,197,94,0.15)' : 'none', color: activeTab === key ? '#22c55e' : '#9ca3af', fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.85rem', transition: 'all 0.2s' }}>
                {label}
              </button>
            ))}
          </div>
          <CodeBlock code={CODE_SAMPLES[activeTab]} lang={activeTab === 'js' ? 'javascript' : activeTab} />
        </section>

        {/* ── Endpoints ── */}
        <section id="endpoints" style={{ marginBottom: '80px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Globe size={18} color="#f59e0b" />
            </div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.4rem', fontWeight: 800, color: '#f0fdf4' }}>Endpoints principaux</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[
              { method: 'POST', path: '/v1/catalog/items', desc: 'Ajouter ou mettre à jour des items', color: '#22c55e' },
              { method: 'POST', path: '/v1/events', desc: 'Envoyer des événements utilisateur', color: '#22c55e' },
              { method: 'POST', path: '/v1/recommend', desc: 'Obtenir des recommandations personnalisées', color: '#22c55e' },
              { method: 'GET', path: '/v1/catalog/items', desc: 'Lister les items du catalogue', color: '#3b82f6' },
              { method: 'GET', path: '/v1/analytics/overview', desc: 'Accéder aux métriques de performance', color: '#3b82f6' },
              { method: 'DELETE', path: '/v1/catalog/items/:id', desc: 'Supprimer un item du catalogue', color: '#ef4444' },
            ].map((ep, i) => (
              <div key={i} style={{ background: 'rgba(10,21,18,0.8)', border: '1px solid rgba(34,197,94,0.08)', borderRadius: '10px', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '16px', transition: 'border-color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(34,197,94,0.2)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(34,197,94,0.08)'}>
                <span style={{ padding: '3px 10px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.05em', background: `${ep.color}15`, color: ep.color, border: `1px solid ${ep.color}25`, flexShrink: 0, minWidth: '56px', textAlign: 'center' }}>{ep.method}</span>
                <code style={{ color: '#4ade80', fontSize: '0.85rem', fontFamily: 'JetBrains Mono, monospace', flexShrink: 0 }}>{ep.path}</code>
                <span style={{ color: '#6b7280', fontSize: '0.85rem', marginLeft: 'auto', textAlign: 'right' }}>{ep.desc}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" style={{ marginBottom: '80px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={18} color="#22c55e" />
            </div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.4rem', fontWeight: 800, color: '#f0fdf4' }}>Questions fréquentes</h2>
          </div>
          <div style={{ background: 'rgba(10,21,18,0.8)', border: '1px solid rgba(34,197,94,0.1)', borderRadius: '16px', padding: '8px 28px' }}>
            {FAQS.map((faq, i) => <FaqItem key={i} {...faq} />)}
          </div>
        </section>

        {/* ── CTA ── */}
        {!user && (
          <div style={{ background: 'linear-gradient(135deg,rgba(34,197,94,0.1),rgba(59,130,246,0.06))', border: '1px solid rgba(34,197,94,0.18)', borderRadius: '20px', padding: '52px 40px', textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px', color: '#f0fdf4' }}>
              Prêt à commencer ?
            </h3>
            <p style={{ color: '#9ca3af', marginBottom: '28px', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Créez votre compte gratuitement et obtenez votre clé API RecoAlgeria en moins de 2 minutes.
            </p>
            <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '13px 28px', borderRadius: '12px', background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '1rem', boxShadow: '0 4px 20px rgba(34,197,94,0.35)', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(34,197,94,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(34,197,94,0.35)'; }}>
              Démarrer gratuitement <ArrowRight size={18} />
            </a>
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <footer style={{ borderTop: '1px solid rgba(34,197,94,0.1)', padding: '32px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '9px', marginBottom: '8px', textDecoration: 'none' }}>
          <Logo />
          <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#f0fdf4' }}>Reco<span style={{ color: '#4ade80' }}>Algeria</span></span>
        </div>
        <p style={{ color: '#6b7280', fontSize: '0.8rem', marginBottom: '12px' }}>La recommandation intelligente, pensée pour l'Algérie.</p>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {[['/', 'Accueil'], ['/docs', 'Documentation'], ['/legal', 'CGU & Confidentialité']].map(([href, label]) => (
            <a key={href} href={href} style={{ color: '#6b7280', fontSize: '0.82rem', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#22c55e'}
              onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>
              {label}
            </a>
          ))}
        </div>
        <p style={{ color: '#374151', fontSize: '0.78rem', marginTop: '16px' }}>© {new Date().getFullYear()} RecoAlgeria — Université Badji Mokhtar, Annaba</p>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  );
}
