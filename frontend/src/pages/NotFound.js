import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, ArrowLeft, Home, Search } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight:'100vh',background:'#03030a',color:'#f1f5f9',
      fontFamily:'Inter,sans-serif',display:'flex',alignItems:'center',
      justifyContent:'center',padding:'40px',textAlign:'center',
      flexDirection:'column',gap:'0',position:'relative',overflow:'hidden'
    }}>
      {/* Orbs décoratifs */}
      <div style={{position:'absolute',width:'400px',height:'400px',borderRadius:'50%',background:'radial-gradient(circle,rgba(99,102,241,.18),transparent 70%)',top:'-80px',left:'-80px',filter:'blur(60px)',pointerEvents:'none'}}/>
      <div style={{position:'absolute',width:'300px',height:'300px',borderRadius:'50%',background:'radial-gradient(circle,rgba(20,184,166,.12),transparent 70%)',bottom:'-40px',right:'-40px',filter:'blur(60px)',pointerEvents:'none'}}/>

      {/* Logo */}
      <a href="/" style={{display:'flex',alignItems:'center',gap:'8px',textDecoration:'none',marginBottom:'48px',position:'relative',zIndex:1}}>
        <Brain size={24} color="#818cf8"/>
        <span style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.2rem',color:'#f1f5f9'}}>
          RecSys<span style={{color:'#818cf8'}}>AI</span>
        </span>
      </a>

      {/* 404 number */}
      <div style={{position:'relative',zIndex:1,marginBottom:'24px'}}>
        <div style={{
          fontFamily:'Syne,sans-serif',fontSize:'clamp(7rem,18vw,12rem)',fontWeight:800,lineHeight:1,
          background:'linear-gradient(135deg,rgba(99,102,241,0.3),rgba(20,184,166,0.2))',
          WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',
          letterSpacing:'-0.04em',userSelect:'none'
        }}>404</div>
      </div>

      {/* Search icon */}
      <div style={{
        width:'64px',height:'64px',borderRadius:'50%',
        background:'rgba(99,102,241,0.12)',border:'1px solid rgba(99,102,241,0.25)',
        display:'flex',alignItems:'center',justifyContent:'center',
        marginBottom:'24px',position:'relative',zIndex:1
      }}>
        <Search size={26} color="#818cf8"/>
      </div>

      <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'clamp(1.5rem,3vw,2rem)',fontWeight:800,marginBottom:'12px',position:'relative',zIndex:1}}>
        Page introuvable
      </h1>
      <p style={{fontSize:'1rem',color:'#64748b',lineHeight:1.6,maxWidth:'400px',marginBottom:'40px',position:'relative',zIndex:1}}>
        Oups ! La page que vous cherchez n'existe pas ou a été déplacée.<br/>
        Retournez à l'accueil pour continuer.
      </p>

      <div style={{display:'flex',gap:'12px',flexWrap:'wrap',justifyContent:'center',position:'relative',zIndex:1}}>
        <button
          onClick={() => navigate(-1)}
          style={{
            display:'flex',alignItems:'center',gap:'7px',
            background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.1)',
            color:'#f1f5f9',borderRadius:'10px',padding:'12px 20px',
            fontSize:'0.9rem',fontWeight:600,cursor:'pointer',transition:'0.2s'
          }}
          onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.1)'}
          onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,0.06)'}
        >
          <ArrowLeft size={16}/> Page précédente
        </button>
        <button
          onClick={() => navigate('/')}
          style={{
            display:'flex',alignItems:'center',gap:'7px',
            background:'linear-gradient(135deg,#6366f1,#4f46e5)',
            border:'none',color:'#fff',borderRadius:'10px',padding:'12px 24px',
            fontSize:'0.9rem',fontWeight:700,cursor:'pointer',
            boxShadow:'0 4px 16px rgba(99,102,241,0.35)',transition:'0.2s'
          }}
          onMouseOver={e=>e.currentTarget.style.boxShadow='0 6px 24px rgba(99,102,241,0.5)'}
          onMouseOut={e=>e.currentTarget.style.boxShadow='0 4px 16px rgba(99,102,241,0.35)'}
        >
          <Home size={16}/> Retour à l'accueil
        </button>
      </div>
    </div>
  );
}
