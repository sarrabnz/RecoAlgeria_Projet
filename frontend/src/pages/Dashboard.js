import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';
import SubscriptionModal from '../components/SubscriptionModal';
import './Dashboard.css';

/* ══════════════════════════════════════════
   SVG ICONS — ALL with explicit width/height
══════════════════════════════════════════ */
const Ic = {
  Home:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  User:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  CreditCard:    ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="22" height="16" x="1" y="4" rx="2"/><line x1="1" x2="23" y1="10" y2="10"/></svg>,
  Code:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
  Bell:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>,
  LogOut:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>,
  Upload:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>,
  FileText:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>,
  Braces:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/></svg>,
  ChevronRight:  ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
  Calendar:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>,
  Clock:         ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Key:           ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>,
  Globe:         ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  BarChart:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>,
  Terminal:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>,
  Copy:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>,
  Check:         ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  AlertTriangle: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>,
  Zap:           ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  Shield:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Building:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>,
  Mail:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>,
  RefreshCw:     ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>,
  X:             ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>,
  MessageSquare: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  Sparkles:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>,
  TrendingUp:    ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>,
  Lock:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Python:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C6.48 2 5 4.48 5 7v2h7v1H5c-2.76 0-4 2-4 5s1.24 5 4 5h1v-2.5c0-.83.67-1.5 1.5-1.5h7c.83 0 1.5-.67 1.5-1.5V9c0-2.76-1.24-5-4-5z"/><path d="M12 22c5.52 0 7-2.48 7-5v-2h-7v-1h7c2.76 0 4-2 4-5s-1.24-5-4-5h-1v2.5c0 .83-.67 1.5-1.5 1.5h-7C8.67 7 8 7.67 8 8.5V15c0 2.76 1.24 5 4 5z"/></svg>,
};

/* ══════════════════════════════════════════
   SIDEBAR
══════════════════════════════════════════ */
function Sidebar({ active, setActive, user, onLogout, unreadNotifs }) {
  const navSections = [
    {
      label: null,
      items: [
        { key:'home', icon:Ic.Home, label:'Accueil' },
      ]
    },
    {
      label: 'Compte',
      items: [
        { key:'profile',      icon:Ic.User,       label:'Profil & Infos' },
      ]
    },
    {
      label: 'Finances',
      items: [
        { key:'subscription', icon:Ic.CreditCard, label:'Abonnement' },
      ]
    },
    {
      label: 'API',
      items: [
        { key:'api',          icon:Ic.Code,       label:'API Recommandation' },
      ]
    },
    {
      label: 'Messagerie',
      items: [
        { key:'notifications', icon:Ic.Bell, label:'Notifications', badge:unreadNotifs },
      ]
    },
  ];
  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar__logo">
        <div className="sidebar__logo-mark">
          <svg viewBox="0 0 36 36" width="24" height="24">
            <defs>
              <linearGradient id="cliLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22c55e"/><stop offset="100%" stopColor="#16a34a"/>
              </linearGradient>
            </defs>
            <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="url(#cliLogoGrad)" opacity="0.15"/>
            <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="none" stroke="#22c55e" strokeWidth="1.5"/>
            <polygon points="18,8 26,12.5 26,22.5 18,27 10,22.5 10,12.5" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.4"/>
            <circle cx="18" cy="17" r="3.5" fill="#22c55e"/>
          </svg>
        </div>
        <div>
          <span className="sidebar__logo-text">Reco<em>Algeria</em></span>
          <span className="sidebar__logo-sub">Client Portal</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        {navSections.map((section, si) => (
          <div key={si}>
            {section.label && (
              <div className="sidebar__section-label">{section.label}</div>
            )}
            {section.items.map(item => (
              <button key={item.key} className={`sidebar__item ${active===item.key?'active':''}`} onClick={()=>setActive(item.key)}>
                <span className="sidebar__item-icon"><item.icon /></span>
                <span>{item.label}</span>
                {item.badge>0 && <span className="sidebar__badge">{item.badge}</span>}
              </button>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar__footer">
        <div className="sidebar__user">
          <div className="sidebar__avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
          <div style={{ flex:1, overflow:'hidden' }}>
            <span className="sidebar__user-name">{user?.firstName} {user?.lastName}</span>
            <span className="sidebar__user-email">{user?.email}</span>
          </div>
        </div>
        <div className="sidebar__footer-actions">

          <button className="sidebar__footer-btn logout" onClick={onLogout}>
            <Ic.LogOut /> Déconnecter
          </button>
        </div>
      </div>
    </aside>
  );
}

/* ══════════════════════════════════════════
   TOPBAR
══════════════════════════════════════════ */
const PAGE_LABELS = { home:'Accueil', profile:'Profil', subscription:'Abonnement', api:'API', notifications:'Notifications' };

function Topbar({ active, user }) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('fr-FR', { weekday:'short', day:'2-digit', month:'short', year:'numeric' });
  return (
    <div className="dash-topbar">
      <div className="dash-topbar-breadcrumb">
        <span>RecoAlgeria</span>
        <span className="dash-topbar-breadcrumb-sep">›</span>
        <strong>{PAGE_LABELS[active]}</strong>
      </div>
      <div className="dash-topbar-right">
        <span className="dash-topbar-date">{dateStr}</span>
        <span className="dash-topbar-email"><Ic.User />{user?.email}</span>
        <span className="dash-status-dot"/>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   DAYS REMAINING WIDGET
══════════════════════════════════════════ */
function DaysWidget({ daysRemaining, plan }) {
  if (daysRemaining == null) return null;
  const pct = Math.min(100, (daysRemaining / 30) * 100);
  const color = daysRemaining <= 3 ? '#f87171' : daysRemaining <= 7 ? '#fbbf24' : '#22c55e';
  const urgency = daysRemaining <= 3 ? 'critical' : daysRemaining <= 7 ? 'warning' : 'ok';
  return (
    <div className={`days-widget days-widget--${urgency}`}>
      <div className="days-widget__left">
        <div className="days-widget__ico">
          {daysRemaining <= 3 ? <Ic.AlertTriangle /> : <Ic.Calendar />}
        </div>
        <div>
          <p className="days-widget__title">
            {daysRemaining <= 0 ? 'Abonnement expiré !' : `${daysRemaining} jour${daysRemaining>1?'s':''} restant${daysRemaining>1?'s':''}`}
          </p>
          <p className="days-widget__sub">Plan {plan} · Renouvellement mensuel</p>
        </div>
      </div>
      <div className="days-widget__bar-wrap">
        <div className="days-widget__bar-bg">
          <div className="days-widget__bar-fill" style={{ width:`${pct}%`, background:color }}/>
        </div>
        <span className="days-widget__pct" style={{ color }}>{daysRemaining}j</span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   HOME VIEW — WOW redesign
══════════════════════════════════════════ */
function HomeView({ user, onUploadClick, setActive, subscription, sentFileName, onDismissBanner }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';
  const isSubscribed = user?.isSubscribed;
  const days = subscription?.daysRemaining;

  const reqLimit = subscription?.planDetails?.requests;
  const kpis = [
    {
      label:'Statut compte',    Icon:Ic.Shield,     color:'green',
      val: isSubscribed ? 'Actif' : 'Gratuit',
      badge: isSubscribed ? 'ok' : 'off',
      badgeLabel: isSubscribed ? '✓ Actif' : '○ Gratuit',
      pct: isSubscribed ? 100 : 20,
    },
    {
      label:'Plan souscrit',    Icon:Ic.Zap,        color:'blue',
      val: subscription?.planDetails?.name || 'Aucun',
      badge: subscription?.planDetails?.name ? 'ok' : 'off',
      badgeLabel: subscription?.planDetails?.name ? 'Actif' : 'Inactif',
      pct: subscription?.planDetails?.name ? 80 : 0,
    },
    {
      label:'Requêtes / mois',  Icon:Ic.BarChart,   color:'amber',
      val: reqLimit === -1 ? '∞' : reqLimit ? reqLimit.toLocaleString() : '—',
      badge: reqLimit ? 'ok' : 'off',
      badgeLabel: reqLimit === -1 ? 'Illimitées' : reqLimit ? 'Incluses' : 'Aucune',
      pct: reqLimit === -1 ? 100 : reqLimit ? 65 : 0,
    },
  ];

  return (
    <div className="view fade-in">
      {/* ── HERO ── */}
      <div className="home-hero">
        <div className="home-hero__grid"/>
        <div className="home-hero__content">
          <div className="home-hero__left">
            <div className="home-hero__badge">
              <span className="home-hero__badge-dot"/>
              Plateforme IA · Dinar Algérien
            </div>
            <h1 className="home-hero__title">
              {greeting}, <em>{user?.firstName}</em> 👋
            </h1>
            <p className="home-hero__sub">
              Bienvenue sur votre espace RecoAlgeria.<br/>
              Envoyez vos données et obtenez votre API de recommandation personnalisée.
            </p>
            <div className="home-hero__actions">
              <button className="btn-primary" onClick={onUploadClick}>
                <Ic.Upload /> Envoyer mes données
              </button>
              <button className="btn-secondary" onClick={()=>setActive('api')}>
                <Ic.Code /> Voir mon API
              </button>
            </div>
          </div>
          <div className="home-hero__right">
            <div className="hero-stat">
              <div className="hero-stat__icon"><Ic.Zap /></div>
              <div className="hero-stat__val">{subscription?.planDetails?.name || 'Gratuit'}</div>
              <div className="hero-stat__label">Plan actuel</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat__icon"><Ic.Shield /></div>
              <div className="hero-stat__val">{isSubscribed ? 'Actif' : 'Inactif'}</div>
              <div className="hero-stat__label">Statut compte</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── SUCCESS BANNER ── */}
      {sentFileName && (
        <div className="success-banner">
          <div className="success-banner__ico"><Ic.Check /></div>
          <div className="success-banner__body">
            <p className="success-banner__title">Fichier envoyé avec succès !</p>
            <p className="success-banner__sub">Notre équipe va traiter vos données et vous envoyer votre API par email sous 24h.</p>
          </div>
          <button className="success-banner__close" onClick={onDismissBanner}><Ic.X /></button>
        </div>
      )}

      {/* ── DAYS WIDGET ── */}
      {subscription && <DaysWidget daysRemaining={days} plan={subscription.planDetails?.name}/>}

      {/* ── KPI CARDS ── */}
      <div className="home-kpi-row">
        {kpis.map((k,i) => (
          <div className={`kpi-card kpi-card--${k.color}`} key={i}>
            <div className="kpi-card__top">
              <div className="kpi-card__icon"><k.Icon /></div>
              <span className={`kpi-card__badge kpi-card__badge--${k.badge}`}>{k.badgeLabel}</span>
            </div>
            <span className="kpi-card__val">{k.val}</span>
            <span className="kpi-card__label">{k.label}</span>
            <div className="kpi-card__progress">
              <div className="kpi-card__progress-fill" style={{ width:`${k.pct}%` }}/>
            </div>
          </div>
        ))}
      </div>

      {/* ── UPLOAD SECTION ── */}
      <div className="upload-hero">
        <div className="upload-hero__icon-wrap"><Ic.Upload /></div>
        <h2 className="upload-hero__title">Envoyez vos données d'interactions</h2>
        <p className="upload-hero__desc">
          Importez votre historique utilisateur-item au format CSV ou JSON.<br/>
          Notre équipe entraîne votre modèle IA et vous livre votre API par email.
        </p>
        <div className="upload-hero__formats">
          <div className="format-card format-card__csv">
            <div className="format-card__icon"><Ic.FileText /></div>
            <div><span className="format-name">CSV</span><span className="format-desc">user_id, item_id, rating</span></div>
          </div>
          <div className="format-card format-card__json">
            <div className="format-card__icon"><Ic.Braces /></div>
            <div><span className="format-name">JSON</span><span className="format-desc">[{"{user_id, item_id}"}]</span></div>
          </div>
        </div>
        <button className="btn-primary" style={{ padding:'13px 30px', fontSize:'0.92rem' }} onClick={onUploadClick}>
          <Ic.Upload /> Envoyer mes données
        </button>
        <p className="upload-hero__note"><Ic.Shield /> Max 50 MB · Chiffrement AES-256 · Traitement sous 24h</p>
      </div>

      {/* ── QUICK LINKS ── */}
      <div className="quick-links">
        {[
          { key:'subscription', icon:Ic.CreditCard, label:'Mon abonnement' },
          { key:'api',          icon:Ic.Code,       label:'Mon API' },
          { key:'notifications',icon:Ic.Bell,       label:'Notifications' },
        ].map(q => (
          <div className="quick-card" key={q.key} onClick={()=>setActive(q.key)}>
            <div className="quick-icon"><q.icon /></div>
            <span className="quick-label">{q.label}</span>
            <div className="quick-arrow"><Ic.ChevronRight /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   UPLOAD MODAL
══════════════════════════════════════════ */
function UploadModal({ onClose, onSent, user, onNeedSubscription }) {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const inputRef = useRef();

  const checkFile = f => {
    if (!f) return;
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['csv','json'].includes(ext)) { setError('Format non supporté. CSV ou JSON uniquement.'); return; }
    if (f.size > 50*1024*1024) { setError('Fichier trop volumineux (max 50 MB).'); return; }
    setError(''); setFile(f);
  };

  const send = async () => {
    if (!file) { setError('Sélectionnez un fichier.'); return; }
    if (!user?.isSubscribed) { onNeedSubscription(); return; }
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      fd.append('dataFile', file);
      await api.post('/data/send', fd, { headers:{ 'Content-Type':'multipart/form-data' } });
      setSuccess(true);
      setTimeout(() => { onSent(); onClose(); }, 2500);
    } catch(err) {
      if (err.response?.status===403) onNeedSubscription();
      else setError(err.response?.data?.error || "Erreur lors de l'envoi.");
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal fade-in" style={{ maxWidth:520 }}>
        <button className="modal__close" onClick={onClose}><Ic.X /></button>
        {success ? (
          <div style={{ textAlign:'center', padding:'40px 0' }}>
            <div style={{ width:72, height:72, borderRadius:'50%', background:'rgba(34,197,94,0.1)', border:'2px solid #22c55e', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 18px', color:'#22c55e' }}>
              <Ic.Check />
            </div>
            <h3 style={{ color:'#4ade80', marginBottom:8, fontSize:'1.15rem', fontWeight:700 }}>Fichier envoyé !</h3>
            <p style={{ color:'var(--text-2)', fontSize:'0.88rem', lineHeight:1.6 }}>Votre fichier <strong style={{ color:'var(--text)' }}>{file?.name}</strong> a été reçu.<br/>Notre équipe vous enverra votre API par email sous 24h.</p>
          </div>
        ) : (
          <>
            <h2 style={{ marginBottom:6, fontSize:'1.1rem', fontWeight:700 }}>Envoyer vos données</h2>
            <p style={{ color:'var(--text-3)', fontSize:'0.84rem', marginBottom:20, lineHeight:1.6 }}>
              Format : <code style={{ color:'var(--green-light)', fontFamily:'var(--mono)', background:'rgba(34,197,94,0.08)', padding:'1px 6px', borderRadius:4 }}>user_id, item_id, rating</code>
            </p>
            <div className={`dropzone ${dragging?'dragging':''} ${file?'has-file':''}`}
              onDragOver={e=>{e.preventDefault();setDragging(true);}}
              onDragLeave={()=>setDragging(false)}
              onDrop={e=>{e.preventDefault();setDragging(false);checkFile(e.dataTransfer.files[0]);}}
              onClick={()=>inputRef.current?.click()}>
              <input ref={inputRef} type="file" accept=".csv,.json" style={{ display:'none' }} onChange={e=>checkFile(e.target.files[0])}/>
              {file ? (
                <div className="dropzone__file">
                  <Ic.FileText />
                  <span className="dropzone__file-name">{file.name}</span>
                  <span className="dropzone__file-size">{(file.size/1024/1024).toFixed(2)} MB</span>
                </div>
              ) : (
                <>
                  <div className="dropzone__icon"><Ic.Upload /></div>
                  <p className="dropzone__text">Glissez votre fichier ici ou <span>cliquez pour parcourir</span></p>
                  <p className="dropzone__hint">CSV ou JSON · Max 50 MB</p>
                </>
              )}
            </div>
            {error && <p className="error-msg"><Ic.AlertTriangle />{error}</p>}
            <div style={{ display:'flex', gap:10, marginTop:18 }}>
              <button className="btn-secondary" style={{ flex:1, justifyContent:'center' }} onClick={onClose}>Annuler</button>
              <button className="btn-primary" style={{ flex:2, justifyContent:'center' }} onClick={send} disabled={loading||!file}>
                {loading ? <><span className="spin">↻</span> Envoi...</> : <><Ic.Upload /> Envoyer</>}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   PROFILE VIEW
══════════════════════════════════════════ */
function ProfileView({ user }) {
  return (
    <div className="view fade-in">
      <div className="view__header">
        <div className="view__tag">Compte</div>
        <h1 className="view__title">Mon Profil</h1>
        <p className="view__sub">Informations de votre compte RecoAlgeria.</p>
      </div>
      <div className="profile-card">
        <div className="profile-card__banner"/>
        <div className="profile-card__body">
          <div className="profile-avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
          <h2 className="profile-name">{user?.firstName} {user?.lastName}</h2>
          <p className="profile-email">{user?.email}</p>
          {user?.company && <p className="profile-company"><Ic.Building />{user.company}</p>}
          <span className={`status-badge ${user?.isSubscribed?'active':'inactive'}`}>
            {user?.isSubscribed ? <><Ic.Check />Abonné actif</> : <><Ic.X />Sans abonnement</>}
          </span>
          <div className="profile-details">
            {[
              { label:'Email',   val:user?.email,        Icon:Ic.Mail     },
              { label:'Prénom',  val:user?.firstName,    Icon:Ic.User     },
              { label:'Nom',     val:user?.lastName,     Icon:Ic.User     },
              { label:'Société', val:user?.company||'—', Icon:Ic.Building },
            ].map(r => (
              <div className="profile-detail-row" key={r.label}>
                <span><r.Icon />{r.label}</span>
                <strong>{r.val}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   SUBSCRIPTION VIEW
══════════════════════════════════════════ */
function SubscriptionView({ user, onSubscribe }) {
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/subscription/status').then(r=>{ setSub(r.data); setLoading(false); }).catch(()=>setLoading(false));
  }, [user]);

  if (loading) return <div className="view-loading"><span className="spin">↻</span> Chargement...</div>;

  if (!sub?.isSubscribed) return (
    <div className="view fade-in">
      <div className="view__header">
        <div className="view__tag">Finances</div>
        <h1 className="view__title">Abonnement</h1>
      </div>
      <div className="no-sub">
        <div className="no-sub__icon"><Ic.CreditCard /></div>
        <h3>Aucun abonnement actif</h3>
        <p>Souscrivez pour accéder à toutes les fonctionnalités RecoAlgeria.</p>
        <button className="btn-primary" onClick={onSubscribe}><Ic.Zap /> Voir les offres</button>
      </div>
    </div>
  );

  const s = sub.subscription;
  const days = s.daysRemaining ?? 0;
  return (
    <div className="view fade-in">
      <div className="view__header">
        <div className="view__tag">Finances</div>
        <h1 className="view__title">Mon Abonnement</h1>
        <p className="view__sub">Détails et état de votre abonnement actif.</p>
      </div>
      <DaysWidget daysRemaining={days} plan={s.planDetails?.name}/>
      <div className="sub-card" style={{ marginTop:18 }}>
        <div className="sub-card__header">
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <span className="sub-plan-name">{s.planDetails?.name}</span>
            <span className="sub-plan-badge active"><Ic.Check />Actif</span>
          </div>
          <div className="sub-plan-price">{(s.planDetails?.price||0) === 0 ? 'Gratuit' : (s.planDetails?.price||0).toLocaleString('fr-DZ')} <span>{(s.planDetails?.price||0) === 0 ? '' : 'DA/mois'}</span></div>
        </div>
        <div className="sub-card__details">
          {[
            { l:'Début',             v:s.startDate?new Date(s.startDate).toLocaleDateString('fr-FR'):'—', I:Ic.Calendar   },
            { l:'Expiration',        v:s.endDate?new Date(s.endDate).toLocaleDateString('fr-FR'):'—',     I:Ic.Calendar   },
            { l:'Jours restants',    v:`${days} jour${days>1?'s':''}`,                                    I:Ic.Clock      },
            { l:'Carte',             v:`**** **** **** ${s.cardLast4||'????'}`,                            I:Ic.CreditCard },
            { l:'Requêtes/mois',     v:s.planDetails?.requests===-1?'Illimitées':s.planDetails?.requests?.toLocaleString(), I:Ic.Zap },
            { l:'Modèles',           v:s.planDetails?.models===-1?'Illimités':s.planDetails?.models,       I:Ic.BarChart   },
          ].map(r=>(
            <div className="sub-detail-row" key={r.l}>
              <span><r.I />{r.l}</span>
              <strong>{r.v}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   API VIEW
══════════════════════════════════════════ */
function ApiView({ onUploadClick }) {
  const [apiInfo, setApiInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadApi = useCallback(() => {
    setRefreshing(true);
    api.get('/client/api-info').then(r=>{ setApiInfo(r.data); setLoading(false); setRefreshing(false); }).catch(()=>{ setLoading(false); setRefreshing(false); });
  }, []);
  useEffect(() => { loadApi(); }, [loadApi]);

  const copy = (text, key) => { navigator.clipboard.writeText(text); setCopied(key); setTimeout(()=>setCopied(''), 2000); };

  if (loading) return <div className="view-loading"><span className="spin">↻</span> Chargement...</div>;

  if (!apiInfo) return (
    <div className="view fade-in">
      <div className="view__header">
        <div className="view__tag">API</div>
        <h1 className="view__title">Mon API</h1>
      </div>
      <div className="no-sub">
        <div className="no-sub__icon"><Ic.Code /></div>
        <h3>Aucune API disponible</h3>
        <p>Envoyez vos données pour que notre équipe génère votre endpoint personnalisé.</p>
        <button className="btn-primary" onClick={onUploadClick}><Ic.Upload /> Envoyer mes données</button>
      </div>
    </div>
  );

  const m = apiInfo.metrics;
  return (
    <div className="view fade-in">
      <div className="view__header" style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
        <div>
          <div className="view__tag">API</div>
          <h1 className="view__title">Mon API Recommandation</h1>
          <p className="view__sub">Votre endpoint personnalisé et métriques de performance.</p>
        </div>
        <button className="btn-secondary" onClick={loadApi} disabled={refreshing} style={{ opacity:refreshing?0.6:1 }}>
          <span style={{ display:'inline-block', animation:refreshing?'spin 1s linear infinite':'none' }}><Ic.RefreshCw /></span> Actualiser
        </button>
      </div>
      <div className="results__sections">
        {apiInfo.customMessage && (
          <div className="results__block results__block--message">
            <p className="results__block-title"><Ic.MessageSquare />Message de votre équipe</p>
            <p style={{ fontSize:'0.9rem', color:'var(--text-2)', lineHeight:1.65 }}>{apiInfo.customMessage}</p>
            {apiInfo.sentAt && <p style={{ fontSize:'0.72rem', color:'var(--green)', marginTop:10 }}>Envoyé le {new Date(apiInfo.sentAt).toLocaleDateString('fr-FR',{ day:'2-digit', month:'long', year:'numeric' })}</p>}
          </div>
        )}
        {[{ t:'Clé API', I:Ic.Key, v:apiInfo.apiKey, k:'key', c:'var(--green-light)' }, { t:'Endpoint', I:Ic.Globe, v:apiInfo.endpoint, k:'url', c:'var(--blue-light)' }].map(b=>(
          <div className="results__block" key={b.k}>
            <h3 className="results__block-title"><b.I />{b.t}</h3>
            <div className="code-block"><code style={{ color:b.c }}>{b.v}</code><button className="copy-btn" onClick={()=>copy(b.v,b.k)}>{copied===b.k?<Ic.Check />:<Ic.Copy />}</button></div>
          </div>
        ))}
        {m && (
          <div className="results__block">
            <h3 className="results__block-title"><Ic.BarChart />Métriques de Performance</h3>
            <div className="metrics-grid">
              {[['Hit@10',(m.hitAt10*100).toFixed(1)+'%','purple'],['NDCG@10',(m.ndcgAt10*100).toFixed(1)+'%','teal'],['MAP@10',(m.mapAt10*100).toFixed(1)+'%','gold'],['Coverage',(m.coverage*100).toFixed(1)+'%','purple'],['Diversity',(m.diversity*100).toFixed(1)+'%','teal'],['Latence',`${m.latencyMs}ms`,'gold']].map(([l,v,c],i)=>(
                <div className={`metric-card metric-card--${c}`} key={i}><div className="metric-val">{v}</div><div className="metric-label">{l}</div></div>
              ))}
            </div>
          </div>
        )}
        <div className="results__block">
          <h3 className="results__block-title"><Ic.Terminal />Exemple cURL</h3>
          <div className="code-block code-block--multi"><pre><code>{apiInfo.exampleCurl}</code></pre><button className="copy-btn" onClick={()=>copy(apiInfo.exampleCurl,'curl')}>{copied==='curl'?<Ic.Check />:<Ic.Copy />}</button></div>
        </div>
        <div className="results__block">
          <h3 className="results__block-title"><Ic.Python />Exemple Python</h3>
          <div className="code-block code-block--multi">
            <pre><code>{`import requests\n\nresponse = requests.post(\n    "${apiInfo.endpoint}",\n    headers={"Authorization": "Bearer ${apiInfo.apiKey}"},\n    json={"user_id": "u_example", "top_k": 10}\n)\nprint(response.json())`}</code></pre>
            <button className="copy-btn" onClick={()=>copy(`import requests\nresponse = requests.post("${apiInfo.endpoint}", headers={"Authorization": "Bearer ${apiInfo.apiKey}"}, json={"user_id": "u_example", "top_k": 10})\nprint(response.json())`,'py')}>{copied==='py'?<Ic.Check />:<Ic.Copy />}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   NOTIFICATIONS VIEW
══════════════════════════════════════════ */
function NotificationsView() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/subscription/notifications').then(r=>{ setNotifs(r.data.notifications); setLoading(false); }).catch(()=>setLoading(false));
  }, []);
  if (loading) return <div className="view-loading"><span className="spin">↻</span> Chargement...</div>;
  return (
    <div className="view fade-in">
      <div className="view__header">
        <div className="view__tag">Messagerie</div>
        <h1 className="view__title">Notifications</h1>
        <p className="view__sub">{notifs.length} message{notifs.length!==1?'s':''} de l'équipe RecoAlgeria.</p>
      </div>
      {notifs.length === 0 ? (
        <div className="no-sub">
          <div className="no-sub__icon"><Ic.Bell /></div>
          <h3>Aucune notification</h3>
          <p>Les messages de l'équipe apparaîtront ici dès qu'ils seront disponibles.</p>
        </div>
      ) : (
        <div className="notifs-list">
          {notifs.map((n,i)=>(
            <div className="notif-card" key={i}>
              <div className="notif-card__header">
                <span className="notif-card__subject"><Ic.MessageSquare />{n.subject}</span>
                <span className="notif-card__date">{new Date(n.created_at).toLocaleDateString('fr-FR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span>
              </div>
              <p className="notif-card__msg">{n.message}</p>
              {n.email_sent && <span className="notif-card__badge"><Ic.Mail />Email envoyé</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   DASHBOARD MAIN
══════════════════════════════════════════ */
export default function Dashboard() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState('home');
  const [viewKey, setViewKey] = useState(0);
  const [showUpload, setShowUpload] = useState(false);
  const [showSub, setShowSub] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [sentFileName, setSentFileName] = useState(null);

  useEffect(() => {
    api.get('/subscription/status').then(r => {
      if (r.data.isSubscribed) { setSubscription(r.data.subscription); setUnreadNotifs(r.data.unreadNotifs || 0); }
    }).catch(()=>{});
  }, [user]);

  const handleLogout = () => { logout(); navigate('/'); };
  const handleUploadClick = () => { if (!user?.isSubscribed) setShowSub(true); else setShowUpload(true); };
  const handleSent = () => { setSentFileName('fichier'); setShowUpload(false); setActive('home'); };
  const handleSetActive = (tab) => { setActive(tab); setViewKey(k=>k+1); };

  const views = {
    home:          <HomeView          key={`home-${viewKey}`}  user={user} onUploadClick={handleUploadClick} setActive={handleSetActive} subscription={subscription} sentFileName={sentFileName} onDismissBanner={()=>setSentFileName(null)}/>,
    profile:       <ProfileView       key={`profile-${viewKey}`} user={user}/>,
    subscription:  <SubscriptionView  key={`sub-${viewKey}`}   user={user} onSubscribe={()=>setShowSub(true)}/>,
    api:           <ApiView           key={`api-${viewKey}`}   onUploadClick={handleUploadClick}/>,
    notifications: <NotificationsView key={`notif-${viewKey}`}/>,
  };

  return (
    <div className="dashboard">
      <Sidebar active={active} setActive={handleSetActive} user={user} onLogout={handleLogout} unreadNotifs={unreadNotifs}/>
      <main className="dashboard__main">
        <Topbar active={active} user={user}/>
        <div className="view-wrap">{views[active]}</div>
      </main>
      {showUpload && <UploadModal onClose={()=>setShowUpload(false)} onSent={handleSent} user={user} onNeedSubscription={()=>{setShowUpload(false);setShowSub(true);}}/>}
      {showSub && <SubscriptionModal onClose={()=>setShowSub(false)} onSuccess={async()=>{ setShowSub(false); await refreshUser(); setShowUpload(true); }}/>}
    </div>
  );
}
