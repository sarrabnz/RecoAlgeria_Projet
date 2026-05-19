import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight, LogOut, LayoutDashboard, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Navbar.css';

/* RecoAlgeria Logo SVG */
function Logo() {
  return (
    <svg viewBox="0 0 36 36" width="32" height="32" style={{flexShrink:0}}>
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e"/>
          <stop offset="100%" stopColor="#16a34a"/>
        </linearGradient>
      </defs>
      {/* Hexagon */}
      <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="url(#logoGrad)" opacity="0.15"/>
      <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="none" stroke="#22c55e" strokeWidth="1.5"/>
      {/* Inner hexagon */}
      <polygon points="18,8 26,12.5 26,22.5 18,27 10,22.5 10,12.5" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.4"/>
      {/* Center dot + rays */}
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

export default function Navbar({ onAccessPlatform }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { label: 'Fonctionnalités', href: '#features' },
    { label: 'Comment ça marche', href: '#how-it-works' },
    { label: 'Sécurité', href: '#security' },
    { label: 'Tarifs', href: '#pricing' },
    { label: 'Documentation', href: '/docs', external: true },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner">
        <a href="/" className="navbar__logo" onClick={e => { e.preventDefault(); navigate('/'); }}>
          <Logo />
          <span>Reco<span className="navbar__logo-accent">Algeria</span></span>
        </a>

        <nav className="navbar__links">
          {navLinks.map(l => (
            <a key={l.label} href={l.href} className="navbar__link" onClick={e => {
              if (l.external) { e.preventDefault(); navigate(l.href); return; }
              e.preventDefault();
              document.querySelector(l.href)?.scrollIntoView({ behavior: 'smooth' });
            }}>{l.label}</a>
          ))}
        </nav>

        <div className="navbar__actions">
          {user ? (
            <>
              <button className="navbar__btn navbar__btn--ghost" onClick={() => navigate('/dashboard')}>
                <LayoutDashboard size={15} /> Dashboard
              </button>
              <button className="navbar__btn navbar__btn--outline" onClick={handleLogout}>
                <LogOut size={14} /> Déconnexion
              </button>
            </>
          ) : (
            <>
              <button className="navbar__btn navbar__btn--ghost" onClick={onAccessPlatform}>
                <User size={14} /> Connexion
              </button>
              <button className="navbar__btn navbar__btn--primary" onClick={onAccessPlatform}>
                Commencer <ArrowRight size={14} />
              </button>
            </>
          )}
        </div>

        <button className="navbar__burger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`navbar__mobile ${menuOpen ? 'navbar__mobile--open' : ''}`}>
        {navLinks.map(l => (
          <a key={l.label} href={l.href} className="navbar__mobile-link" onClick={e => {
            e.preventDefault();
            setMenuOpen(false);
            if (l.external) { navigate(l.href); return; }
            document.querySelector(l.href)?.scrollIntoView({ behavior: 'smooth' });
          }}>{l.label}</a>
        ))}
        <div className="navbar__mobile-actions">
          {user ? (
            <>
              <button className="navbar__btn navbar__btn--ghost" onClick={() => { navigate('/dashboard'); setMenuOpen(false); }}>
                <LayoutDashboard size={15} /> Dashboard
              </button>
              <button className="navbar__btn navbar__btn--outline" onClick={() => { handleLogout(); setMenuOpen(false); }}>
                <LogOut size={14} /> Déconnexion
              </button>
            </>
          ) : (
            <button className="navbar__btn navbar__btn--primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { onAccessPlatform(); setMenuOpen(false); }}>
              Commencer <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
