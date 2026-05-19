import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, FileText, Eye, Lock, Users, Globe, ChevronDown,
  Mail, ArrowRight, BookOpen, Database, Rocket
} from 'lucide-react';

const LAST_UPDATE = '7 mai 2026';

/* ── Logo RecoAlgeria ── */
function Logo() {
  return (
    <svg viewBox="0 0 36 36" width="30" height="30" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="lgLegal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="url(#lgLegal)" opacity="0.15" />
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

const CGU_SECTIONS = [
  {
    id: 'objet', icon: FileText, color: '#22c55e',
    title: '1. Objet et champ d\'application',
    content: `Les présentes Conditions Générales d'Utilisation (ci-après « CGU ») régissent l'accès et l'utilisation de la plateforme RecoAlgeria (ci-après « la Plateforme »), éditée par RecoAlgeria, projet académique de l'Université Badji Mokhtar, Annaba, Algérie.

En accédant à la Plateforme, en créant un compte ou en utilisant nos services, vous acceptez sans réserve les présentes CGU. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser nos services.

Ces CGU s'appliquent à toute personne physique ou morale souhaitant accéder aux services de recommandation algorithmique proposés par RecoAlgeria, incluant l'accès à l'API, au tableau de bord analytique, et à toute fonctionnalité associée.`
  },
  {
    id: 'compte', icon: Users, color: '#3b82f6',
    title: '2. Création de compte et accès',
    content: `Pour accéder aux services RecoAlgeria, vous devez créer un compte en fournissant des informations exactes, complètes et à jour. Vous êtes seul responsable de la confidentialité de vos identifiants de connexion.

Conditions d'éligibilité :
• Être âgé d'au moins 18 ans ou avoir obtenu le consentement parental
• Disposer d'une adresse email valide et vérifiée
• Accepter les présentes CGU et la Politique de Confidentialité

RecoAlgeria se réserve le droit de suspendre ou résilier tout compte en cas de violation des présentes CGU, de comportement abusif, ou de tentative de détournement des systèmes de la Plateforme.

Votre clé API est personnelle et confidentielle. Toute utilisation faite sous votre clé API engage votre responsabilité. En cas de compromission, régénérez votre clé immédiatement depuis le tableau de bord.`
  },
  {
    id: 'services', icon: Globe, color: '#f59e0b',
    title: '3. Description des services',
    content: `RecoAlgeria propose une plateforme de recommandation algorithmique accessible via API, comprenant :

Service de recommandation hybride : combinaison de filtrage collaboratif et basé sur le contenu pour générer des suggestions personnalisées adaptées au comportement de vos utilisateurs.

Gestion du catalogue : import, indexation et mise à jour de vos données produits, articles ou contenus via des endpoints dédiés.

Collecte d'événements : enregistrement des interactions utilisateurs (clics, achats, vues, notations) pour améliorer la pertinence des recommandations.

Tableau de bord analytique : suivi en temps réel des performances, des appels API, du taux de clic et des métriques de précision.

RecoAlgeria se réserve le droit de modifier, améliorer ou discontinuer tout ou partie des services, moyennant un préavis raisonnable communiqué par email.`
  },
  {
    id: 'obligations', icon: Shield, color: '#22c55e',
    title: '4. Obligations de l\'utilisateur',
    content: `En utilisant la Plateforme, vous vous engagez à :

• Utiliser les services conformément aux lois algériennes et internationales en vigueur
• Ne pas tenter d'accéder à des ressources non autorisées ou de contourner les mesures de sécurité
• Ne pas utiliser l'API à des fins illicites, frauduleuses ou contraires à l'ordre public
• Respecter les limites d'utilisation associées à votre plan tarifaire
• Informer RecoAlgeria de toute anomalie de sécurité dans les meilleurs délais
• Ne pas revendre ou redistribuer l'accès à nos services sans autorisation écrite préalable

Toute violation de ces obligations pourra entraîner la suspension immédiate du compte.`
  },
  {
    id: 'propriete', icon: Lock, color: '#a78bfa',
    title: '5. Propriété intellectuelle',
    content: `L'ensemble des éléments constituant la Plateforme RecoAlgeria — logiciels, algorithmes, interfaces, bases de données, marques, logos et documentation — sont la propriété de RecoAlgeria et sont protégés par les lois algériennes relatives à la propriété intellectuelle.

L'accès à la Plateforme ne confère aucun droit de propriété sur ces éléments. Toute reproduction ou exploitation non autorisée est strictement interdite.

Concernant vos données : vous conservez l'intégralité des droits sur vos données (catalogue, données utilisateurs, événements). En les soumettant à la Plateforme, vous nous accordez uniquement une licence limitée aux seules fins de la fourniture des services.`
  },
  {
    id: 'responsabilite', icon: Eye, color: '#ef4444',
    title: '6. Limitation de responsabilité',
    content: `RecoAlgeria s'engage à maintenir la Plateforme en conditions opérationnelles dans la limite du possible. Cependant, notre responsabilité est limitée dans les cas suivants :

• Interruptions temporaires pour maintenance planifiée (notifiées 48h à l'avance) ou urgence technique
• Perte de données résultant d'une utilisation incorrecte de l'API
• Préjudices indirects liés à l'utilisation ou l'indisponibilité des services
• Inexactitudes dans les recommandations générées (la pertinence dépend de la qualité des données fournies)

En aucun cas la responsabilité de RecoAlgeria ne pourra excéder les sommes effectivement versées au titre de l'abonnement mensuel en cours.`
  },
];

const PRIVACY_SECTIONS = [
  {
    id: 'collecte', icon: Database, color: '#22c55e',
    title: '1. Données collectées',
    content: `Dans le cadre de la fourniture de nos services, RecoAlgeria collecte les catégories de données suivantes :

Données d'identification : nom, prénom, adresse email, société (lors de la création du compte).

Données d'utilisation : logs d'appels API (horodatage, endpoints appelés, codes de réponse), volume de requêtes, erreurs rencontrées.

Données transmises via l'API : votre catalogue de produits/contenus, les identifiants de vos utilisateurs finaux (sous forme anonymisée ou pseudonymisée), les événements d'interaction.

Données techniques : adresse IP, type de navigateur (à des fins de sécurité et de détection de fraude).

RecoAlgeria ne collecte pas de données sensibles au sens de la réglementation applicable.`
  },
  {
    id: 'utilisation', icon: Globe, color: '#3b82f6',
    title: '2. Finalités du traitement',
    content: `Vos données sont utilisées pour les finalités suivantes :

• Fourniture et amélioration des services de recommandation (exécution du contrat)
• Gestion de votre compte et de votre abonnement (exécution du contrat)
• Sécurité de la Plateforme et détection des fraudes (intérêt légitime)
• Envoi de communications relatives au service — mises à jour, alertes, factures (exécution du contrat)
• Amélioration de nos algorithmes par analyse agrégée et anonymisée (intérêt légitime)
• Communication marketing uniquement avec votre consentement explicite

Nous ne vendons, ne louons et ne partageons jamais vos données personnelles à des tiers à des fins commerciales.`
  },
  {
    id: 'conservation', icon: Lock, color: '#f59e0b',
    title: '3. Conservation et sécurité',
    content: `Durées de conservation :
• Données de compte : durée de l'abonnement + 3 ans après résiliation
• Logs d'API : 12 mois glissants
• Données de catalogue et événements : jusqu'à suppression explicite ou résiliation
• Données de facturation : 10 ans (obligations comptables algériennes)

Mesures de sécurité mises en œuvre :
• Chiffrement en transit via TLS 1.3 sur toutes les communications
• Chiffrement au repos via AES-256 pour les données stockées
• Authentification par token JWT avec durée de vie limitée
• Infrastructure hébergée en Algérie, conformément aux exigences locales
• Accès aux données restreint aux seuls personnels habilités`
  },
  {
    id: 'droits', icon: Users, color: '#22c55e',
    title: '4. Vos droits',
    content: `Conformément à la réglementation sur la protection des données, vous disposez des droits suivants :

Droit d'accès : obtenir une copie des données personnelles que nous détenons vous concernant.

Droit de rectification : corriger des données inexactes ou incomplètes.

Droit à l'effacement : demander la suppression de vos données, sous réserve des obligations légales de conservation.

Droit à la portabilité : recevoir vos données dans un format structuré et lisible par machine.

Droit d'opposition : vous opposer au traitement à des fins de marketing.

Pour exercer ces droits, contactez-nous à : privacy@recoalgeria.dz

Nous nous engageons à répondre à toute demande dans un délai maximum de 30 jours.`
  },
  {
    id: 'cookies', icon: Eye, color: '#a78bfa',
    title: '5. Cookies et traceurs',
    content: `La Plateforme utilise uniquement des cookies strictement nécessaires au fonctionnement du service. Aucun cookie de traçage publicitaire n'est utilisé.

Cookies utilisés :
• recoalgeria_session : maintien de la session authentifiée (durée : session)
• recoalgeria_csrf : protection contre les attaques CSRF (durée : session)
• recoalgeria_prefs : mémorisation de vos préférences d'interface (durée : 1 an)

Vous pouvez configurer votre navigateur pour refuser les cookies, mais cela pourrait affecter le fonctionnement de certaines fonctionnalités.`
  },
  {
    id: 'contact-privacy', icon: Mail, color: '#ef4444',
    title: '6. Contact et réclamations',
    content: `Pour toute question relative à la protection de vos données personnelles ou pour exercer vos droits :

RecoAlgeria — Protection des données
Email : privacy@recoalgeria.dz
Adresse : Université Badji Mokhtar, Annaba, Algérie

En cas de désaccord sur la manière dont vos données sont traitées, vous avez le droit d'introduire une réclamation auprès de l'autorité de contrôle compétente en Algérie.

RecoAlgeria s'engage à traiter toute réclamation avec sérieux et à apporter une réponse motivée dans un délai de 30 jours ouvrables.`
  },
];

function AccordionSection({ section }) {
  const [open, setOpen] = useState(false);
  const Icon = section.icon;
  return (
    <div style={{ background: 'rgba(10,21,18,0.8)', border: `1px solid ${open ? section.color + '30' : 'rgba(34,197,94,0.1)'}`, borderRadius: '14px', overflow: 'hidden', transition: 'border-color 0.25s' }}>
      <button onClick={() => setOpen(v => !v)} style={{ width: '100%', padding: '20px 24px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px', fontFamily: 'Outfit, sans-serif', textAlign: 'left' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '9px', flexShrink: 0, background: `${section.color}12`, border: `1px solid ${section.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={18} color={section.color} />
        </div>
        <span style={{ flex: 1, color: '#f0fdf4', fontWeight: 600, fontSize: '0.95rem' }}>{section.title}</span>
        <div style={{ transition: 'transform 0.25s', transform: open ? 'rotate(180deg)' : 'none', flexShrink: 0 }}>
          <ChevronDown size={18} color="#22c55e" />
        </div>
      </button>
      {open && (
        <div style={{ padding: '0 24px 24px', borderTop: '1px solid rgba(34,197,94,0.07)' }}>
          <div style={{ paddingTop: '20px', color: '#9ca3af', fontSize: '0.9rem', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
            {section.content}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LegalPage() {
  const [activeTab, setActiveTab] = useState('cgu');
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', background: '#020a07', color: '#f0fdf4', fontFamily: 'Outfit, sans-serif' }}>

      {/* ── Navbar ── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid rgba(34,197,94,0.1)', background: 'rgba(2,10,7,0.92)', backdropFilter: 'blur(18px)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '9px', textDecoration: 'none', fontWeight: 700, fontSize: '1.1rem', color: '#f0fdf4' }}>
            <Logo />
            Reco<span style={{ color: '#4ade80' }}>Algeria</span>
          </a>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <BookOpen size={13} color="#22c55e" />
              <span style={{ color: '#22c55e', fontSize: '0.78rem', fontWeight: 600 }}>Documents légaux</span>
            </div>
            <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '9px', background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: '#fff', border: 'none', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.875rem', boxShadow: '0 2px 12px rgba(34,197,94,0.3)', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(34,197,94,0.45)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(34,197,94,0.3)'; }}>
              Accueil <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '64px 32px' }}>

        {/* ── Hero ── */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '100px', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', marginBottom: '20px' }}>
            <Shield size={13} color="#22c55e" />
            <span style={{ color: '#4ade80', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Documents légaux</span>
          </div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontSize: 'clamp(1.8rem,4vw,2.5rem)', fontWeight: 800, marginBottom: '12px', lineHeight: 1.2, color: '#f0fdf4' }}>
            CGU & Politique de<br />
            <span style={{ background: 'linear-gradient(135deg,#22c55e,#4ade80)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>confidentialité</span>
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>Dernière mise à jour : {LAST_UPDATE} · RecoAlgeria</p>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', background: 'rgba(10,21,18,0.8)', borderRadius: '12px', padding: '4px', width: 'fit-content', border: '1px solid rgba(34,197,94,0.1)' }}>
          {[
            { key: 'cgu', icon: FileText, label: "Conditions d'utilisation" },
            { key: 'privacy', icon: Shield, label: 'Politique de confidentialité' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 20px', borderRadius: '9px', border: 'none', cursor: 'pointer', background: activeTab === tab.key ? 'rgba(34,197,94,0.15)' : 'none', color: activeTab === tab.key ? '#22c55e' : '#9ca3af', fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.875rem', transition: 'all 0.2s' }}>
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Intro ── */}
        <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '14px', padding: '18px 22px', marginBottom: '24px', display: 'flex', gap: '12px' }}>
          <Shield size={17} color="#22c55e" style={{ flexShrink: 0, marginTop: '2px' }} />
          <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>
            {activeTab === 'cgu'
              ? 'En utilisant RecoAlgeria, vous acceptez les conditions suivantes. En cas de question, notre équipe est disponible à contact@recoalgeria.dz.'
              : 'RecoAlgeria s\'engage à protéger vos données personnelles. Cette politique explique quelles données nous collectons, pourquoi et comment nous les utilisons.'}
          </p>
        </div>

        {/* ── Sections ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '48px' }}>
          {(activeTab === 'cgu' ? CGU_SECTIONS : PRIVACY_SECTIONS).map(section => (
            <AccordionSection key={section.id} section={section} />
          ))}
        </div>

        {/* ── Footer légal ── */}
        <div style={{ borderTop: '1px solid rgba(34,197,94,0.08)', paddingTop: '32px', textAlign: 'center' }}>
          <p style={{ color: '#4b5563', fontSize: '0.82rem', lineHeight: 1.6, marginBottom: '16px' }}>
            Ces documents sont régis par le droit algérien. Tout litige sera soumis à la compétence des tribunaux d'Annaba.
          </p>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href="mailto:contact@recoalgeria.dz" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#22c55e', fontSize: '0.83rem', textDecoration: 'none' }}>
              <Mail size={13} /> contact@recoalgeria.dz
            </a>
            <a href="mailto:privacy@recoalgeria.dz" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#22c55e', fontSize: '0.83rem', textDecoration: 'none' }}>
              <Lock size={13} /> privacy@recoalgeria.dz
            </a>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer style={{ borderTop: '1px solid rgba(34,197,94,0.1)', padding: '32px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '9px', marginBottom: '8px' }}>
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
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
