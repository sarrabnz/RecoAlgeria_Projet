import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Brain, Zap, MessageSquare, RefreshCw, Shuffle, LayoutDashboard,
  Lock, Shield, KeyRound, FileCheck, ArrowRight, CheckCircle2,
  ChevronDown, TrendingUp, Cpu, Globe, BarChart3,
  Sparkles, Code2, Database, Rocket
} from 'lucide-react';
import Navbar from '../components/Navbar';
import AuthModal from '../components/AuthModal';
import { useAuth } from '../context/AuthContext';
import './LandingPage.css';

const FEATURES = [
  { Icon: Brain, color: 'green', title: 'Recommandation IA Hybride', desc: 'Deux modèles avancés fusionnés pour des suggestions ultra-précises, diversifiées et adaptées à chaque utilisateur.' },
  { Icon: MessageSquare, color: 'blue', title: 'Compréhension des Avis', desc: 'Votre IA lit et comprend les retours de vos clients pour personnaliser encore mieux les recommandations.' },
  { Icon: Zap, color: 'gold', title: 'API Instantanée', desc: 'Intégrez la recommandation intelligente dans votre application en quelques lignes de code seulement.' },
  { Icon: RefreshCw, color: 'green', title: 'Apprentissage Continu', desc: "Vos modèles s'améliorent avec le temps, au rythme de vos données. Toujours plus pertinents." },
  { Icon: Shuffle, color: 'blue', title: 'Diversité Garantie', desc: 'Fini les recommandations répétitives. Vos utilisateurs découvrent, explorent, et restent engagés.' },
  { Icon: LayoutDashboard, color: 'gold', title: 'Tableau de Bord Complet', desc: 'Suivez vos performances en temps réel : appels API, taux de clics, métriques de précision.' },
];

const SECURITY = [
  { Icon: Lock, title: 'Chiffrement Total', desc: 'Vos données transitent et sont stockées de manière entièrement chiffrée. Aucun compromis.' },
  { Icon: Shield, title: 'Isolation Totale', desc: "Chaque client dispose de son propre espace sécurisé. Vos données ne sont jamais partagées." },
  { Icon: KeyRound, title: 'Authentification Forte', desc: "Tokens sécurisés, rotation automatique et logs d'accès complets pour un contrôle total." },
  { Icon: FileCheck, title: 'Données en Algérie', desc: 'Votre data reste sur le territoire algérien. Conformité locale garantie, sans compromis.' },
];

const PLANS = [
  {
    name: 'Starter', price: 'Gratuit', period: '', desc: 'Pour tester et découvrir la plateforme',
    features: ['500 requêtes / mois', '1 modèle personnalisé', 'Tableau de bord simple', 'Support par email'],
    cta: 'Commencer gratuitement', highlight: false
  },
  {
    name: 'Pro', price: '15 000', period: 'DA / mois', desc: 'Pour les PME et startups algériennes',
    features: ['50 000 requêtes / mois', '5 modèles personnalisés', 'Dashboard avancé + métriques', 'Support prioritaire', 'Réentraînements illimités'],
    cta: 'Passer au Pro', highlight: true, badge: 'Le plus choisi'
  },
  {
    name: 'Entreprise', price: 'Sur devis', period: '', desc: 'Pour les grandes plateformes',
    features: ['Requêtes illimitées', 'Modèles illimités', 'GPU dédié', 'SLA garanti', 'Accompagnement technique'],
    cta: 'Nous contacter', highlight: false
  },
];

const STATS = [
  { val: '< 50ms', label: 'Latence API', icon: Zap },
  { val: '+34%', label: 'Taux de conversion', icon: TrendingUp },
  { val: '100%', label: 'Données en Algérie', icon: Globe },
  { val: 'DZD', label: 'Tarifs en dinars', icon: BarChart3 },
];

const RESULTS = [
  { val: '+34%', label: 'de taux de conversion moyen', color: 'green' },
  { val: '+22%', label: 'de panier moyen', color: 'blue' },
  { val: '3×', label: "plus d'engagement client", color: 'gold' },
  { val: '< 24h', label: "pour intégrer l'API", color: 'green' },
];

function useReveal(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

/* ── ANIMATED HERO VISUAL ── */
function HeroVisual() {
  const [step, setStep] = useState(0);
  const STEPS = 5;

  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % STEPS), 1600);
    return () => clearInterval(t);
  }, []);

  /* ── Layout (percentage of 560×420 viewBox) ── */
  const VW = 560, VH = 420;
  const nodes = [
    { id:'input',  cx:80,  cy:210, label:'Données',    sub:'CSV / JSON', icon:'📦', color:'#22c55e' },
    { id:'clean',  cx:210, cy:110, label:'Nettoyage',  sub:'Validation', icon:'🔍', color:'#60a5fa' },
    { id:'ai',     cx:280, cy:210, label:'IA',         sub:'Modèle v2.4',icon:'🧠', color:'#22c55e', big:true },
    { id:'eval',   cx:210, cy:310, label:'Évaluation', sub:'Hit@10·NDCG', icon:'📊', color:'#fbbf24' },
    { id:'api',    cx:400, cy:130, label:'API',        sub:'REST · Live', icon:'⚡', color:'#22c55e' },
    { id:'ec',     cx:490, cy:210, label:'E-commerce', sub:'Client DZ',   icon:'🛒', color:'#60a5fa' },
    { id:'result', cx:400, cy:300, label:'Résultats',  sub:'+34% conv.',  icon:'📈', color:'#4ade80' },
  ];

  const edges = [
    { from:'input', to:'clean', active:[0,1] },
    { from:'input', to:'ai',    active:[1,2] },
    { from:'input', to:'eval',  active:[0]   },
    { from:'clean', to:'ai',    active:[1,2] },
    { from:'ai',    to:'api',   active:[2,3] },
    { from:'ai',    to:'eval',  active:[2]   },
    { from:'eval',  to:'api',   active:[3]   },
    { from:'api',   to:'ec',    active:[3,4] },
    { from:'api',   to:'result',active:[4]   },
    { from:'ec',    to:'result',active:[4]   },
  ];

  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));

  /* bezier curve helper */
  const curve = (x1, y1, x2, y2) => {
    const mx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  };

  /* node radius */
  const R = 28, Rb = 36;

  /* container size — percentage to px */
  const pctX = cx => `${(cx / VW) * 100}%`;
  const pctY = cy => `${(cy / VH) * 100}%`;

  return (
    <div className="hero__flow-container">
      <div className="hero__flow-grid" />
      <div className="hero__flow-glow" />

      {/* Status */}
      <div className="flow-status">
        <span className="flow-status__dot" />
        Pipeline actif · v2.4.1
      </div>

      {/* SVG edges layer */}
      <svg
        className="hero__flow-svg"
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <marker id="arr" markerWidth="7" markerHeight="5" refX="5" refY="2.5" orient="auto">
            <polygon points="0 0, 7 2.5, 0 5" fill="rgba(34,197,94,0.6)" />
          </marker>
          <marker id="arrBlue" markerWidth="7" markerHeight="5" refX="5" refY="2.5" orient="auto">
            <polygon points="0 0, 7 2.5, 0 5" fill="rgba(96,165,250,0.6)" />
          </marker>
          <filter id="edgeGlow">
            <feGaussianBlur stdDeviation="2.5" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>

        {edges.map((e, i) => {
          const a = nodeMap[e.from], b = nodeMap[e.to];
          if (!a || !b) return null;
          const isActive = e.active.includes(step);
          const r1 = a.big ? Rb : R, r2 = b.big ? Rb : R;
          const dx = b.cx - a.cx, dy = b.cy - a.cy;
          const len = Math.sqrt(dx*dx + dy*dy);
          const x1 = a.cx + (dx/len)*r1, y1 = a.cy + (dy/len)*r1;
          const x2 = b.cx - (dx/len)*r2, y2 = b.cy - (dy/len)*r2;
          return (
            <path
              key={i}
              d={curve(x1, y1, x2, y2)}
              fill="none"
              stroke={isActive ? 'rgba(34,197,94,0.7)' : 'rgba(34,197,94,0.1)'}
              strokeWidth={isActive ? 1.8 : 1}
              strokeDasharray={isActive ? 'none' : '5 5'}
              markerEnd={isActive ? 'url(#arr)' : undefined}
              filter={isActive ? 'url(#edgeGlow)' : undefined}
              style={{ transition: 'stroke 0.5s ease, stroke-width 0.5s ease' }}
            />
          );
        })}

        {/* Animated packet dots on active edges */}
        {edges.map((e, i) => {
          const a = nodeMap[e.from], b = nodeMap[e.to];
          if (!a || !b || !e.active.includes(step)) return null;
          const r1 = a.big ? Rb : R, r2 = b.big ? Rb : R;
          const dx = b.cx - a.cx, dy = b.cy - a.cy;
          const len = Math.sqrt(dx*dx + dy*dy);
          const x1 = a.cx + (dx/len)*r1, y1 = a.cy + (dy/len)*r1;
          const x2 = b.cx - (dx/len)*r2, y2 = b.cy - (dy/len)*r2;
          const pathId = `ep${i}`;
          return (
            <g key={`pkt-${i}`}>
              <path id={pathId} d={curve(x1,y1,x2,y2)} fill="none" stroke="none"/>
              <circle r="3.5" fill="#22c55e" opacity="0.9" filter="url(#edgeGlow)">
                <animateMotion dur="1.0s" repeatCount="indefinite">
                  <mpath href={`#${pathId}`}/>
                </animateMotion>
              </circle>
            </g>
          );
        })}
      </svg>

      {/* Node elements */}
      {nodes.map((n) => {
        const isActive = step % nodes.length === nodes.indexOf(n) ||
          edges.some(e => e.active.includes(step) && (e.from === n.id || e.to === n.id));
        return (
          <div
            key={n.id}
            className={`flow-node ${n.big ? 'flow-node--central' : ''} ${isActive ? 'flow-node--active' : ''}`}
            style={{
              left: pctX(n.cx),
              top:  pctY(n.cy),
              '--node-color': n.color,
            }}
          >
            <div className="flow-node__icon">{n.icon}</div>
            <div className="flow-node__label">{n.label}</div>
            {!n.big && <div className="flow-node__sub">{n.sub}</div>}
            {n.big && <div className="flow-node__sub">{n.sub}</div>}
            {isActive && <div className="flow-node__ring" />}
          </div>
        );
      })}

      {/* Bottom metrics */}
      <div className="flow-metrics">
        <div className="flow-metric">
          <span className="flow-metric__val">42ms</span>
          <span className="flow-metric__key">Latence</span>
        </div>
        <div className="flow-metric flow-metric--blue">
          <span className="flow-metric__val">+34%</span>
          <span className="flow-metric__key">Conversion</span>
        </div>
        <div className="flow-metric flow-metric--amber">
          <span className="flow-metric__val">97%</span>
          <span className="flow-metric__key">Hit@10</span>
        </div>
        <div className="flow-metric">
          <span className="flow-metric__val">15K</span>
          <span className="flow-metric__key">DA/mois</span>
        </div>
      </div>
    </div>
  );
}


function HeroSection({ onAccessPlatform }) {
  const [heroRef, heroVisible] = useReveal(0.01);
  const [typed, setTyped] = useState('');
  const full = 'ventes';
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      setTyped(full.slice(0, ++i));
      if (i === full.length) clearInterval(t);
    }, 120);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="hero" ref={heroRef}>
      <div className="hero__bg-dots" />
      <div className="orb orb--1" /><div className="orb orb--2" />

      <div className={`hero__content ${heroVisible ? 'revealed' : ''}`}>
        <div className="hero__badge">
          <span className="hero__badge-dot" />
          <span>La première plateforme IA de recommandation 100% algérienne</span>
        </div>

        <h1 className="hero__title">
          Boostez vos <span className="hero__title-accent">{typed}<span className="cursor-blink">|</span></span>
          <br />grâce à l'intelligence artificielle
        </h1>

        <p className="hero__sub">
          Offrez à vos clients des recommandations personnalisées et pertinentes.
          Intégrez notre API en <strong>moins de 24h</strong> — aucune expertise IA requise.
          Tarification en <strong>dinars algériens</strong>.
        </p>

        <div className="hero__actions">
          <button className="hero__cta-primary" onClick={onAccessPlatform}>
            <Rocket size={17} />
            Accéder à la plateforme
            <ArrowRight size={16} />
          </button>
          <button className="hero__cta-secondary" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
            <Code2 size={15} />
            Voir comment ça marche
          </button>
        </div>

        <div className="hero__trust">
          <CheckCircle2 size={13} className="hero__trust-icon" />
          <span>Essai gratuit · Sans carte bancaire · Support en français et arabe</span>
        </div>

        <div className="hero__stats">
          {STATS.map(({ val, label, icon: Icon }) => (
            <div className="hero__stat" key={label}>
              <Icon size={15} className="hero__stat-icon" />
              <span className="hero__stat-val">{val}</span>
              <span className="hero__stat-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`hero__visual ${heroVisible ? 'revealed' : ''}`}>
        <HeroVisual />
      </div>

      <button className="hero__scroll-hint" onClick={() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })}>
        <span>Découvrir</span>
        <ChevronDown size={17} className="hero__scroll-icon" />
      </button>
    </section>
  );
}

function ResultsSection() {
  const [ref, visible] = useReveal();
  return (
    <section className="section results" id="results" ref={ref}>
      <div className={`section__inner ${visible ? 'revealed' : ''}`}>
        <div className="results__top">
          <div className="section__tag"><TrendingUp size={13} />Résultats concrets</div>
          <h2 className="section__title">Ce que nos clients gagnent</h2>
          <p className="section__sub">Des améliorations mesurables, visibles dès les premières semaines.</p>
        </div>
        <div className="results__grid">
          {RESULTS.map((r, i) => (
            <div className={`result-card result-card--${r.color}`} key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="result-card__val">{r.val}</div>
              <div className="result-card__label">{r.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const [ref, visible] = useReveal();
  return (
    <section className="section features" id="features" ref={ref}>
      <div className={`section__inner ${visible ? 'revealed' : ''}`}>
        <div className="section__tag"><Brain size={13} />Fonctionnalités</div>
        <h2 className="section__title">Tout ce dont vous avez besoin<br /><span className="accent">pour recommander mieux</span></h2>
        <p className="section__sub">Une plateforme complète, pensée pour les entreprises algériennes.</p>
        <div className="features__grid">
          {FEATURES.map(({ Icon, color, title, desc }, i) => (
            <div className={`feature-card feature-card--${color}`} key={i} style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="feature-card__icon-wrap">
                <Icon size={21} className="feature-card__icon" />
              </div>
              <h3 className="feature-card__title">{title}</h3>
              <p className="feature-card__desc">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const [ref, visible] = useReveal();
  const steps = [
    { num: '01', Icon: Globe, title: 'Découvrez la plateforme', desc: "Accédez au site web et explorez les fonctionnalités via la page d'accueil. Créez votre compte en quelques secondes." },
    { num: '02', Icon: Lock, title: 'Connectez-vous à votre espace', desc: "Après inscription, accédez à votre espace personnel sécurisé et personnalisé selon votre profil." },
    { num: '03', Icon: Database, title: 'Importez vos données', desc: "Téléversez vos datasets depuis le tableau de bord, puis sélectionnez votre offre d'abonnement (Starter, Pro ou Entreprise)." },
    { num: '04', Icon: Cpu, title: 'Traitement par notre pipeline IA', desc: "Notre pipeline hybride SA-RL-Rec + GAN-SeqDiv traite vos données et génère votre API de recommandation personnalisée." },
    { num: '05', Icon: Zap, title: 'API prête à intégrer', desc: 'Recevez votre API personnalisée avec les métriques de performance. Intégrez-la directement dans votre système.' },
    { num: '06', Icon: BarChart3, title: 'Suivez vos performances', desc: "Consultez votre tableau de bord analytique : métriques, état de l'abonnement, et assistance disponible à tout moment." },
  ];
  return (
    <section className="section how-it-works" id="how-it-works" ref={ref}>
      <div className={`section__inner ${visible ? 'revealed' : ''}`}>
        <div className="section__tag"><Rocket size={13} />Comment ça marche</div>
        <h2 className="section__title">De vos données à l'IA<br /><span className="accent">en moins de 24 heures</span></h2>
        <p className="section__sub">Un processus simple, transparent, entièrement automatisé.</p>
        <div className="steps">
          {steps.map(({ num, Icon, title, desc }, i) => (
            <div className="step" key={i}>
              <div className="step__header">
                <div className="step__num-badge">{num}</div>
                <div className="step__icon-bg"><Icon size={19} /></div>
              </div>
              <h3 className="step__title">{title}</h3>
              <p className="step__desc">{desc}</p>
              {i < steps.length - 1 && <div className="step__line" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SecuritySection() {
  const [ref, visible] = useReveal();
  return (
    <section className="section security" id="security" ref={ref}>
      <div className={`section__inner ${visible ? 'revealed' : ''}`}>
        <div className="security__layout">
          <div className="security__left">
            <div className="section__tag"><Shield size={13} />Sécurité & Conformité</div>
            <h2 className="section__title">Vos données restent<br /><span className="accent">en Algérie</span></h2>
            <p className="section__sub">Infrastructure hébergée localement. Conformité réglementaire algérienne garantie. Vos données ne quittent jamais le territoire.</p>
            <div className="security__certif">
              {['TLS 1.3', 'AES-256', 'JWT', 'Données locales', 'httpOnly'].map(c => (
                <span className="certif-badge" key={c}>
                  <CheckCircle2 size={11} />{c}
                </span>
              ))}
            </div>
          </div>
          <div className="security__grid">
            {SECURITY.map(({ Icon, title, desc }, i) => (
              <div className="security-card" key={i}>
                <div className="security-card__icon"><Icon size={21} /></div>
                <h3 className="security-card__title">{title}</h3>
                <p className="security-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PricingSection({ onAccessPlatform }) {
  const [ref, visible] = useReveal();
  return (
    <section className="section pricing" id="pricing" ref={ref}>
      <div className={`section__inner ${visible ? 'revealed' : ''}`}>
        <div className="section__tag"><BarChart3 size={13} />Tarifs en DZD</div>
        <h2 className="section__title">Des prix pensés pour<br /><span className="accent">les entreprises algériennes</span></h2>
        <p className="section__sub">Payez en dinars. Commencez gratuitement. Évoluez à votre rythme.</p>
        <div className="pricing__grid">
          {PLANS.map((p, i) => (
            <div className={`pricing-card ${p.highlight ? 'pricing-card--highlight' : ''}`} key={i}>
              {p.badge && <div className="pricing-card__badge">{p.badge}</div>}
              <div className="pricing-card__header">
                <span className="pricing-card__name">{p.name}</span>
                <div className="pricing-card__price">
                  {p.period
                    ? (<><span className="pricing-card__amount">{p.price}</span><span className="pricing-card__period"> {p.period}</span></>)
                    : (<span className="pricing-card__amount pricing-card__amount--devis">{p.price}</span>)
                  }
                </div>
                <p className="pricing-card__desc">{p.desc}</p>
              </div>
              <ul className="pricing-card__features">
                {p.features.map((f, j) => (
                  <li key={j}><CheckCircle2 size={15} className="pricing-card__check" />{f}</li>
                ))}
              </ul>
              <button className={`pricing-card__cta ${p.highlight ? 'pricing-card__cta--primary' : ''}`} onClick={onAccessPlatform}>
                {p.cta} <ArrowRight size={15} />
              </button>
            </div>
          ))}
        </div>
        <p className="pricing__note">
          <CheckCircle2 size={13} />
          Tous les plans incluent un support en français et en arabe · Sans engagement
        </p>
      </div>
    </section>
  );
}

function CtaBannerSection({ onAccessPlatform }) {
  const [ref, visible] = useReveal();
  return (
    <section className="section cta-banner" ref={ref}>
      <div className={`cta-banner__inner ${visible ? 'revealed' : ''}`}>
        <div className="cta-banner__orb cta-banner__orb--1" />
        <div className="cta-banner__orb cta-banner__orb--2" />
        <div className="cta-banner__content">
          <div className="section__tag"><Sparkles size={13} />Prêt à vous lancer ?</div>
          <h2 className="cta-banner__title">Rejoignez les entreprises algériennes<br />qui recommandent plus <span className="accent">intelligemment</span></h2>
          <p className="cta-banner__sub">Commencez gratuitement. Votre première API de recommandation est prête en moins de 24 heures.</p>
          <button className="hero__cta-primary" onClick={onAccessPlatform}>
            <Rocket size={17} />
            Créer mon compte gratuit
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer__inner">
        <div className="footer__brand">
          <div className="footer__logo">
            <div className="footer__logo-mark">
              <svg viewBox="0 0 32 32" width="22" height="22">
                <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="none" stroke="#22c55e" strokeWidth="2"/>
                <circle cx="16" cy="16" r="5" fill="#22c55e"/>
              </svg>
            </div>
            <span className="footer__logo-text">Reco<span>Algeria</span></span>
          </div>
          <p className="footer__tagline">La recommandation intelligente, pensée pour l'Algérie.</p>
        </div>
        <div className="footer__links">
          <div className="footer__col"><span className="footer__col-title">Produit</span><a href="#features">Fonctionnalités</a><a href="#pricing">Tarifs</a><a href="#security">Sécurité</a></div>
          <div className="footer__col"><span className="footer__col-title">Ressources</span><a href="/docs">Documentation API</a><a href="/docs#etapes">Guide d'intégration</a><a href="/docs#faq">FAQ</a></div>
          <div className="footer__col"><span className="footer__col-title">Légal</span><a href="/legal">CGU</a><a href="/legal">Politique de confidentialité</a><a href="mailto:contact@recoalgeria.dz">Contact</a></div>
        </div>
      </div>
      <div className="footer__bottom">
        <span>© {new Date().getFullYear()} RecoAlgeria — Université Badji Mokhtar, Annaba</span>
        <a href="mailto:contact@recoalgeria.dz" className="footer__mail">contact@recoalgeria.dz</a>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  const [showAuth, setShowAuth] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleAccessPlatform = () => {
    if (user) navigate('/dashboard');
    else setShowAuth(true);
  };

  return (
    <div className="landing">
      <Navbar onAccessPlatform={handleAccessPlatform} />
      <HeroSection onAccessPlatform={handleAccessPlatform} />
      <ResultsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <SecuritySection />
      <PricingSection onAccessPlatform={handleAccessPlatform} />
      <CtaBannerSection onAccessPlatform={handleAccessPlatform} />
      <Footer />
      {showAuth && (
        <AuthModal onClose={() => setShowAuth(false)} onSuccess={() => { setShowAuth(false); navigate('/dashboard'); }} />
      )}
    </div>
  );
}
