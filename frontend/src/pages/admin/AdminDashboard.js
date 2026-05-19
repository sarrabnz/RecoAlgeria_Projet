import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../../context/AdminContext';
import adminApi from '../../hooks/useAdminApi';
import './AdminDashboard.css';

/* ══════════════════════════════════════════
   SVG ICONS — Lucide-style (all with explicit w/h)
══════════════════════════════════════════ */
const I = {
  LayoutDashboard: ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>,
  Users:           ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  CreditCard:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="22" height="16" x="1" y="4" rx="2"/><line x1="1" x2="23" y1="10" y2="10"/></svg>,
  TrendingUp:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>,
  Database:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></svg>,
  Send:            ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>,
  LogOut:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>,
  User:            ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Check:           ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  X:               ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>,
  Trash2:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>,
  Mail:            ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>,
  Search:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  BarChart2:       ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>,
  Key:             ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>,
  Globe:           ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  Copy:            ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>,
  Calendar:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>,
  FileText:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>,
  Download:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>,
  RefreshCw:       ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>,
  Zap:             ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  Cpu:             ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M20 15h2M15 2v2M9 2v2M2 9h2M20 9h2"/></svg>,
  DollarSign:      ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  ArrowUp:         ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>,
  ArrowDown:       ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m19 12-7 7-7-7"/><path d="M12 5v14"/></svg>,
  Target:          ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
  Sparkles:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>,
  Activity:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  MessageSquare:   ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  Bell:            ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>,
  Settings:        ()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>,
};

/* ══════════════════════════════════════════
   CHARTS — SVG inline
══════════════════════════════════════════ */
function LineChart({ data, color = '#22c55e', height = 180 }) {
  const [hover, setHover] = useState(null);
  if (!data || data.length === 0) return null;
  const w = 560, h = height, pad = { top: 20, right: 20, bottom: 40, left: 52 };
  const iw = w - pad.left - pad.right, ih = h - pad.top - pad.bottom;
  const maxVal = Math.max(...data.map(d => d.revenue), 1);
  const pts = data.map((d, i) => ({
    x: pad.left + (i / (data.length - 1)) * iw,
    y: pad.top + ih - (d.revenue / maxVal) * ih,
    val: d.revenue, label: d.month
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `M ${pts[0].x} ${pts[0].y} ` + pts.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ') + ` L ${pts[pts.length-1].x} ${pad.top + ih} L ${pts[0].x} ${pad.top + ih} Z`;
  const gid = `lg${color.replace(/[^a-z0-9]/gi,'')}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width:'100%', height:'100%', overflow:'visible' }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
        const y = pad.top + ih * (1 - t);
        return <g key={i}>
          <line x1={pad.left} x2={pad.left+iw} y1={y} y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>
          <text x={pad.left-10} y={y+4} textAnchor="end" fill="#516858" fontSize="10">{Math.round(maxVal*t).toLocaleString()}</text>
        </g>;
      })}
      <path d={areaD} fill={`url(#${gid})`}/>
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      {pts.map((p, i) => (
        <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor:'pointer' }}>
          <circle cx={p.x} cy={p.y} r="5" fill={color} stroke="#080f0b" strokeWidth="2" opacity={hover===i?1:0.7}/>
          {hover===i && <>
            <rect x={p.x-42} y={p.y-34} width="84" height="26" rx="6" fill="#0f1c14" stroke={color} strokeWidth="1"/>
            <text x={p.x} y={p.y-17} textAnchor="middle" fill={color} fontSize="11" fontWeight="700">{p.val.toLocaleString()} DZD</text>
          </>}
          <text x={p.x} y={h-8} textAnchor="middle" fill="#516858" fontSize="9">{p.label}</text>
        </g>
      ))}
    </svg>
  );
}

function BarChart({ data, color = '#22c55e', height = 160 }) {
  const [hover, setHover] = useState(null);
  if (!data || data.length === 0) return null;
  const w = 560, h = height, pad = { top: 16, right: 8, bottom: 36, left: 8 };
  const iw = w - pad.left - pad.right, ih = h - pad.top - pad.bottom;
  const maxVal = Math.max(...data.map(d => d.count||d.revenue||0), 1);
  const barW = iw / data.length * 0.6;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width:'100%', height:'100%' }}>
      {data.map((d, i) => {
        const val = d.count||d.revenue||0;
        const bh = (val/maxVal)*ih;
        const x = pad.left + (i/data.length)*iw + (iw/data.length - barW)/2;
        const y = pad.top + ih - bh;
        return (
          <g key={i} onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(null)} style={{ cursor:'pointer' }}>
            <rect x={x} y={pad.top} width={barW} height={ih} rx="4" fill="rgba(255,255,255,0.02)"/>
            <rect x={x} y={y} width={barW} height={Math.max(bh,2)} rx="4" fill={hover===i?'#4ade80':color} style={{ transition:'fill 0.2s' }}/>
            <text x={x+barW/2} y={h-8} textAnchor="middle" fill="#516858" fontSize="8">{d.day||d.month||''}</text>
            {hover===i && val>0 && <>
              <rect x={x-8} y={y-24} width={barW+16} height="20" rx="4" fill="#0f1c14" stroke={color} strokeWidth="1"/>
              <text x={x+barW/2} y={y-9} textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">{val}</text>
            </>}
          </g>
        );
      })}
    </svg>
  );
}

function DonutChart({ data, colors, size = 160 }) {
  const [hover, setHover] = useState(null);
  const total = Object.values(data).reduce((a,b)=>a+b,0)||1;
  const entries = Object.entries(data);
  let cumAngle = -Math.PI / 2;
  const cx = size/2, cy = size/2, r = size*0.38, ir = r*0.62;
  const slices = entries.map(([key, val], i) => {
    const angle = (val/total)*2*Math.PI;
    const x1=cx+r*Math.cos(cumAngle), y1=cy+r*Math.sin(cumAngle);
    cumAngle += angle;
    const x2=cx+r*Math.cos(cumAngle), y2=cy+r*Math.sin(cumAngle);
    const xi1=cx+ir*Math.cos(cumAngle-angle), yi1=cy+ir*Math.sin(cumAngle-angle);
    const xi2=cx+ir*Math.cos(cumAngle), yi2=cy+ir*Math.sin(cumAngle);
    const large = angle>Math.PI?1:0;
    return { key, val, color:colors[i%colors.length], pct:Math.round((val/total)*100),
      path:`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${ir} ${ir} 0 ${large} 0 ${xi1} ${yi1} Z` };
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((s,i)=><path key={i} d={s.path} fill={s.color} opacity={hover===null||hover===i?1:0.3} style={{ transition:'opacity 0.2s',cursor:'pointer' }} onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(null)}/>)}
      <text x={cx} y={cy-5} textAnchor="middle" fill="#ecfdf5" fontSize="22" fontWeight="800" fontFamily="'Space Grotesk',sans-serif">{total}</text>
      <text x={cx} y={cy+12} textAnchor="middle" fill="#516858" fontSize="9" fontFamily="'Plus Jakarta Sans',sans-serif">abonnés</text>
    </svg>
  );
}

function RadarChart({ size = 200 }) {
  const labels = ['Précision','Diversité','Couverture','Vitesse','Satisfaction'];
  const values = [0.82, 0.74, 0.88, 0.95, 0.79];
  const cx=size/2, cy=size/2, r=size*0.36, n=labels.length;
  const pts = vals => vals.map((v,i)=>{ const a=(i/n)*2*Math.PI-Math.PI/2; return { x:cx+r*v*Math.cos(a), y:cy+r*v*Math.sin(a) }; });
  const str = p => p.map((pt,i)=>`${i===0?'M':'L'} ${pt.x} ${pt.y}`).join(' ')+'Z';
  const dataPts = pts(values);
  const labelPts = labels.map((_,i)=>{ const a=(i/n)*2*Math.PI-Math.PI/2; return { x:cx+(r+18)*Math.cos(a), y:cy+(r+18)*Math.sin(a) }; });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.25,0.5,0.75,1].map((f,i)=><path key={i} d={str(pts(Array(n).fill(f)))} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>)}
      {labels.map((_,i)=>{ const a=(i/n)*2*Math.PI-Math.PI/2; return <line key={i} x1={cx} y1={cy} x2={cx+r*Math.cos(a)} y2={cy+r*Math.sin(a)} stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>; })}
      <path d={str(dataPts)} fill="rgba(34,197,94,0.15)" stroke="#22c55e" strokeWidth="2"/>
      {dataPts.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="4" fill="#22c55e" stroke="#080f0b" strokeWidth="1.5"/>)}
      {labels.map((label,i)=><text key={i} x={labelPts[i].x} y={labelPts[i].y} textAnchor="middle" dominantBaseline="middle" fill="#516858" fontSize="9" fontWeight="600" fontFamily="'Plus Jakarta Sans',sans-serif">{label}</text>)}
    </svg>
  );
}

/* ══════════════════════════════════════════
   CALENDAR
══════════════════════════════════════════ */
function RevenueCalendar({ monthlyRevenue }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const year=currentDate.getFullYear(), month=currentDate.getMonth();
  const monthNames=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const dayNames=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const offset=(firstDay+6)%7;
  const days=Array.from({length:offset+daysInMonth},(_,i)=>i<offset?null:i-offset+1);
  const monthRev=monthlyRevenue?.find(m=>m.year===year&&m.monthNum===month+1);
  const prevMonthRev=monthlyRevenue?.find(m=>m.monthNum===month);
  return (
    <div className="revenue-calendar">
      <div className="cal-header">
        <button className="cal-nav" onClick={()=>setCurrentDate(new Date(year,month-1,1))}>‹</button>
        <div className="cal-title">
          <span>{monthNames[month]} {year}</span>
          {monthRev&&<span className="cal-rev">{monthRev.revenue.toLocaleString()} DZD</span>}
        </div>
        <button className="cal-nav" onClick={()=>setCurrentDate(new Date(year,month+1,1))}>›</button>
      </div>
      {prevMonthRev&&monthRev&&prevMonthRev.revenue>0&&(
        <div className="cal-trend">
          {monthRev.revenue>=prevMonthRev.revenue
            ?<span className="trend-up">↑ +{(((monthRev.revenue-prevMonthRev.revenue)/prevMonthRev.revenue)*100).toFixed(1)}% vs mois précédent</span>
            :<span className="trend-down">↓ {(((prevMonthRev.revenue-monthRev.revenue)/prevMonthRev.revenue)*100).toFixed(1)}% vs mois précédent</span>}
        </div>
      )}
      <div className="cal-grid">
        {dayNames.map(d=><div key={d} className="cal-day-name">{d}</div>)}
        {days.map((d,i)=>{
          const isToday=d&&new Date().getDate()===d&&new Date().getMonth()===month&&new Date().getFullYear()===year;
          return <div key={i} className={`cal-day ${!d?'empty':''} ${isToday?'today':''}`}>{d&&<span>{d}</span>}</div>;
        })}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   SIDEBAR
══════════════════════════════════════════ */
function AdminSidebar({ active, setActive, admin, onLogout }) {
  const nav = [
    { key:'stats',         Icon:I.LayoutDashboard, label:'Statistiques',     section:'MENU' },
    { key:'clients',       Icon:I.Users,           label:'Gérer Clients',    section:null },
    { key:'subscriptions', Icon:I.CreditCard,      label:'Abonnements',      section:null },
    { key:'gain',          Icon:I.TrendingUp,      label:'Gains & Revenus',  section:'FINANCES' },
    { key:'datafiles',     Icon:I.Database,        label:'Data Clients',     section:'DONNÉES' },
    { key:'results',       Icon:I.Send,            label:'Envoi Résultats',  section:null },
  ];

  let lastSection = null;
  return (
    <aside className="adm-sidebar">
      <div className="adm-sidebar__brand">
        <div className="adm-brand-mark">
          <svg viewBox="0 0 36 36" width="24" height="24">
            <defs>
              <linearGradient id="aLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22c55e"/>
                <stop offset="100%" stopColor="#16a34a"/>
              </linearGradient>
            </defs>
            <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="url(#aLogoGrad)" opacity="0.18"/>
            <polygon points="18,2 31,9.5 31,26.5 18,34 5,26.5 5,9.5" fill="none" stroke="#22c55e" strokeWidth="1.5"/>
            <polygon points="18,8 26,12.5 26,22.5 18,27 10,22.5 10,12.5" fill="none" stroke="#22c55e" strokeWidth="1" opacity="0.35"/>
            <circle cx="18" cy="17" r="3.5" fill="#22c55e"/>
            <line x1="18" y1="10" x2="18" y2="13" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
            <line x1="18" y1="21" x2="18" y2="24" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
          </svg>
        </div>
        <div>
          <span className="adm-sidebar__name">Reco<em>Algeria</em></span>
          <span className="adm-sidebar__role">Administration</span>
        </div>
      </div>

      <nav className="adm-sidebar__nav">
        {nav.map(item => {
          const showSection = item.section && item.section !== lastSection;
          if (item.section) lastSection = item.section;
          return (
            <React.Fragment key={item.key}>
              {showSection && <div className="adm-nav-section">{item.section}</div>}
              <button className={`adm-nav-item ${active===item.key?'active':''}`} onClick={()=>setActive(item.key)}>
                <span className="adm-nav-icon"><item.Icon /></span>
                <span className="adm-nav-label">{item.label}</span>
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      <div className="adm-sidebar__footer">
        <div className="adm-admin-info">
          <div className="adm-admin-avatar">A</div>
          <div><p className="adm-admin-name">{admin?.name || 'Admin'}</p><p className="adm-admin-email">{admin?.email}</p></div>
        </div>
        <button className="adm-logout" onClick={onLogout}><I.LogOut /> Déconnecter</button>
      </div>
    </aside>
  );
}

/* ══════════════════════════════════════════
   STATS VIEW — redesigned
══════════════════════════════════════════ */
function StatsView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    adminApi.get('/stats').then(r=>{ setData(r.data); setLoading(false); }).catch(()=>setLoading(false));
  }, []);
  if (loading) return <Loader />;
  if (!data) return <Empty text="Impossible de charger les statistiques." />;
  const { overview, subsByPlan, monthlyRevenue, dailySignups, recentClients } = data;
  const planColors = ['#22c55e','#60a5fa','#fbbf24','#a78bfa'];
  const planEntries = Object.entries(subsByPlan);
  const totalSubs = Object.values(subsByPlan).reduce((a,b)=>a+b,0)||1;

  const kpis = [
    { label:'Total Clients',  val: overview.totalClients,                            color:'green',  Icon:I.Users,      trend:'+12%', pct:72, sub:'actifs ce mois' },
    { label:'Abonnements',    val: overview.totalSubs,                               color:'blue',   Icon:I.CreditCard, trend:'+8%',  pct:58, sub:'en cours' },
    { label:'Jobs Traités',   val: overview.totalJobs,                               color:'amber',  Icon:I.Cpu,        trend:'+24%', pct:85, sub:'cette semaine' },
    { label:'Revenus Totaux', val:`${(overview.totalRevenue||0).toLocaleString()} DZD`, color:'purple', Icon:I.DollarSign, trend:'+15%', pct:63, sub:'objectif annuel' },
  ];

  // Mock activity
  const activities = [
    { text: <><strong>Nouveau client</strong> inscrit sur le plan Pro</>, time: 'il y a 5 min', dot:'green' },
    { text: <><strong>Fichier uploadé</strong> — analyse en cours</>, time: 'il y a 18 min', dot:'blue' },
    { text: <><strong>Abonnement</strong> Starter expirant dans 3 jours</>, time: 'il y a 1h', dot:'amber' },
    { text: <><strong>Résultats</strong> envoyés à 2 clients</>, time: 'il y a 3h', dot:'green' },
    { text: <><strong>Erreur API</strong> détectée — endpoint client</>, time: 'il y a 5h', dot:'red' },
  ];

  return (
    <div className="adm-view fade-in">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-tag">Vue d'ensemble</div>
          <h1 className="adm-page-title">Statistiques Générales</h1>
          <p className="adm-page-sub">Tableaux de bord analytiques de la plateforme.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="adm-kpi-grid">
        {kpis.map((k,i)=>(
          <div className={`adm-kpi adm-kpi--${k.color}`} key={i}>
            <div className="adm-kpi__glow"/>
            <div className="adm-kpi__top">
              <div className="adm-kpi__icon-wrap"><k.Icon /></div>
              <span className={`adm-kpi__trend-badge up`}><I.ArrowUp />{k.trend}</span>
            </div>
            <span className="adm-kpi__val">{k.val}</span>
            <span className="adm-kpi__label">{k.label}</span>
            <span className="adm-kpi__sub">{k.sub}</span>
            <div className="adm-kpi__progress">
              <div className="adm-kpi__progress-fill" style={{ width:`${k.pct}%` }}/>
            </div>
          </div>
        ))}
      </div>

      {/* ── ROW 1: Revenue chart (large) + Recent Clients ── */}
      <div className="adm-charts-row">
        <div className="adm-chart-card">
          <div className="adm-chart-header">
            <div className="adm-chart-title-group">
              <div className="adm-chart-title"><I.TrendingUp />Courbe des revenus</div>
              <div className="adm-chart-subtitle">12 derniers mois · DZD</div>
            </div>
          </div>
          <div className="adm-svg-wrap"><LineChart data={monthlyRevenue} color="#22c55e"/></div>
        </div>
        <div className="adm-chart-card">
          <div className="adm-chart-header" style={{ marginBottom:12 }}>
            <div className="adm-chart-title"><I.Users />Derniers clients</div>
          </div>
          <div className="adm-recent-list">
            {(!recentClients||recentClients.length===0)&&<p className="adm-empty-sm">Aucun client.</p>}
            {(recentClients||[]).slice(0,6).map((c,i)=>(
              <div className="adm-recent-item" key={i}>
                <div className="adm-recent-avatar">{c.name?.[0]||'?'}</div>
                <div className="adm-recent-info">
                  <span className="adm-recent-name">{c.name}</span>
                  <span className="adm-recent-email">{c.email}</span>
                </div>
                <span className="adm-recent-date">{new Date(c.date).toLocaleDateString('fr-FR',{day:'2-digit',month:'short'})}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── ROW 2: Inscriptions + Plans + Performance IA + Activité ── */}
      <div className="adm-charts-grid4">

        {/* Inscriptions bar */}
        <div className="adm-chart-card">
          <div className="adm-chart-header" style={{ marginBottom:10 }}>
            <div className="adm-chart-title-group">
              <div className="adm-chart-title"><I.Users />Inscriptions</div>
              <div className="adm-chart-subtitle">14 derniers jours</div>
            </div>
          </div>
          <div style={{ height:150 }}><BarChart data={dailySignups} color="#60a5fa" height={150}/></div>
        </div>

        {/* Plans donut */}
        <div className="adm-chart-card">
          <div className="adm-chart-header" style={{ marginBottom:10 }}>
            <div className="adm-chart-title-group">
              <div className="adm-chart-title"><I.Target />Répartition Plans</div>
              <div className="adm-chart-subtitle">Abonnés actifs</div>
            </div>
          </div>
          <div className="adm-donut-layout" style={{ gap:14 }}>
            <DonutChart data={subsByPlan} colors={planColors} size={150}/>
            <div className="adm-donut-legend">
              {planEntries.map(([plan,count],idx)=>(
                <div key={plan} className="adm-legend-item">
                  <div className="adm-legend-dot" style={{ background:planColors[idx] }}/>
                  <span className="adm-legend-label">{plan.charAt(0).toUpperCase()+plan.slice(1)}</span>
                  <span className="adm-legend-val">{count}</span>
                  <span className="adm-legend-pct">{Math.round((count/totalSubs)*100)}%</span>
                </div>
              ))}
              <div className="adm-legend-total"><span>Total</span><strong>{totalSubs}</strong></div>
            </div>
          </div>
        </div>

        {/* Performance radar */}
        <div className="adm-chart-card">
          <div className="adm-chart-header" style={{ marginBottom:10 }}>
            <div className="adm-chart-title-group">
              <div className="adm-chart-title"><I.Activity />Performance IA</div>
              <div className="adm-chart-subtitle">Métriques modèle</div>
            </div>
          </div>
          <div className="adm-radar-layout" style={{ gap:14 }}>
            <RadarChart size={180}/>
            <div className="adm-radar-metrics">
              {[['Hit@10','82%','#22c55e'],['NDCG@10','74%','#60a5fa'],['Coverage','88%','#fbbf24'],['Latence','<50ms','#22c55e'],['Score','79%','#a78bfa']].map(([k,v,c])=>(
                <div key={k} className="adm-radar-row">
                  <span className="adm-radar-key">{k}</span>
                  <span className="adm-radar-val" style={{ color:c }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activity feed */}
        <div className="adm-chart-card">
          <div className="adm-chart-header" style={{ marginBottom:10 }}>
            <div className="adm-chart-title"><I.Activity />Activité récente</div>
          </div>
          <div className="adm-activity-feed">
            {activities.map((a,i)=>(
              <div className="adm-activity-item" key={i}>
                <div className={`adm-activity-dot ${a.dot}`}/>
                <div className="adm-activity-body">
                  <div className="adm-activity-text">{a.text}</div>
                  <div className="adm-activity-time">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

/* ══════════════════════════════════════════
   CLIENTS VIEW
══════════════════════════════════════════ */
function ClientsView() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [notifying, setNotifying] = useState(null);
  const [notifForm, setNotifForm] = useState({ subject:'', message:'' });
  const [notifSent, setNotifSent] = useState({});

  const load = useCallback(() => {
    setLoading(true);
    adminApi.get('/clients').then(r=>{ setClients(r.data.clients); setLoading(false); }).catch(()=>setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);

  const deleteClient = async (id) => {
    if (!window.confirm('Supprimer ce client et toutes ses données ?')) return;
    setDeleting(id);
    try { await adminApi.delete(`/clients/${id}`); load(); } catch { alert('Erreur.'); }
    finally { setDeleting(null); }
  };

  const sendNotif = async (client) => {
    if (!notifForm.subject||!notifForm.message) { alert('Sujet et message requis.'); return; }
    try {
      await adminApi.post('/notify', { userId:client.id, subject:notifForm.subject, message:notifForm.message });
      setNotifSent(s=>({...s,[client.id]:true}));
      setNotifying(null); setNotifForm({ subject:'', message:'' });
      setTimeout(()=>setNotifSent(s=>({...s,[client.id]:false})), 3000);
    } catch(err) { alert('Erreur: '+(err.response?.data?.error||err.message)); }
  };

  const filtered = clients.filter(c=>`${c.firstName} ${c.lastName} ${c.email} ${c.company}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="adm-view fade-in">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-tag">Gestion</div>
          <h1 className="adm-page-title">Clients</h1>
          <p className="adm-page-sub">{clients.length} client(s) inscrit(s) sur la plateforme.</p>
        </div>
      </div>
      <div className="adm-toolbar">
        <div className="adm-search-wrap">
          <span className="adm-search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></span>
          <input className="adm-search" placeholder="Rechercher par nom, email, société..." value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <span className="adm-count-badge">{filtered.length} résultat(s)</span>
      </div>
      {loading ? <Loader /> : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Client</th><th>Email</th><th>Société</th><th>Inscription</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length===0&&<tr><td colSpan="6" className="adm-table-empty">Aucun client trouvé.</td></tr>}
              {filtered.map(c=>(
                <React.Fragment key={c.id}>
                  <tr>
                    <td><div className="adm-client-cell"><div className="adm-mini-avatar">{c.firstName?.[0]}{c.lastName?.[0]}</div><span>{c.firstName} {c.lastName}</span></div></td>
                    <td className="adm-muted">{c.email}</td>
                    <td>{c.company||<span className="adm-muted">—</span>}</td>
                    <td className="adm-muted">{new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <span className={`adm-status-pill ${c.isSubscribed?'active':'inactive'}`}>
                        {c.isSubscribed?<><I.Check />Abonné</>:<><I.X />Libre</>}
                      </span>
                    </td>
                    <td>
                      <div style={{ display:'flex', gap:6 }}>
                        <button className="adm-btn-action" onClick={()=>setNotifying(notifying===c.id?null:c.id)}>
                          {notifSent[c.id]?<><I.Check />Envoyé</>:<><I.Mail />Notifier</>}
                        </button>
                        <button className="adm-btn-del" onClick={()=>deleteClient(c.id)} disabled={deleting===c.id}>
                          {deleting===c.id?'...':<><I.Trash2 /></>}
                        </button>
                      </div>
                    </td>
                  </tr>
                  {notifying===c.id&&(
                    <tr className="adm-notif-row">
                      <td colSpan="6">
                        <div className="adm-notif-form">
                          <input className="adm-search" placeholder="Sujet..." value={notifForm.subject} onChange={e=>setNotifForm(f=>({...f,subject:e.target.value}))} style={{ marginBottom:8, paddingLeft:14 }}/>
                          <textarea className="adm-textarea" placeholder="Message personnalisé..." rows="3" value={notifForm.message} onChange={e=>setNotifForm(f=>({...f,message:e.target.value}))}/>
                          <div style={{ display:'flex', gap:8, marginTop:8 }}>
                            <button className="adm-send-btn" onClick={()=>sendNotif(c)}><I.Send />Envoyer par email</button>
                            <button className="adm-btn-del" onClick={()=>setNotifying(null)}><I.X />Annuler</button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   SUBSCRIPTIONS VIEW
══════════════════════════════════════════ */
function SubscriptionsView() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const load = useCallback(()=>{ setLoading(true); adminApi.get('/subscriptions').then(r=>{ setSubs(r.data.subscriptions); setLoading(false); }).catch(()=>setLoading(false)); },[]);
  useEffect(()=>{ load(); },[load]);
  const deleteSub = async (id) => {
    if (!window.confirm('Résilier cet abonnement ?')) return;
    setDeleting(id);
    try { await adminApi.delete(`/subscriptions/${id}`); load(); } catch { alert('Erreur.'); }
    finally { setDeleting(null); }
  };
  const planColor = { starter:'teal', pro:'indigo', enterprise:'amber' };
  return (
    <div className="adm-view fade-in">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-tag">Gestion</div>
          <h1 className="adm-page-title">Abonnements</h1>
          <p className="adm-page-sub">{subs.length} abonnement(s) actif(s).</p>
        </div>
      </div>
      {loading?<Loader/>:(
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Client</th><th>Email</th><th>Plan</th><th>Début</th><th>Fin</th><th>Jours restants</th><th>Carte</th><th>Actions</th></tr></thead>
            <tbody>
              {subs.length===0&&<tr><td colSpan="8" className="adm-table-empty">Aucun abonnement.</td></tr>}
              {subs.map(s=>{
                const days = s.daysRemaining??0;
                return (
                  <tr key={s.id}>
                    <td><div className="adm-client-cell"><div className="adm-mini-avatar">{s.clientName?.[0]}</div><span>{s.clientName}</span></div></td>
                    <td className="adm-muted">{s.clientEmail}</td>
                    <td><span className={`adm-plan-pill adm-plan-pill--${planColor[s.plan]||'indigo'}`}>{s.planName}</span></td>
                    <td className="adm-muted">{s.startDate?new Date(s.startDate).toLocaleDateString('fr-FR'):'—'}</td>
                    <td className="adm-muted">{s.endDate?new Date(s.endDate).toLocaleDateString('fr-FR'):'—'}</td>
                    <td><span className={`adm-days-badge ${days<=3?'critical':days<=7?'warning':'ok'}`}>{days}j</span></td>
                    <td className="adm-muted mono">**** {s.cardLast4||'????'}</td>
                    <td><button className="adm-btn-del" onClick={()=>deleteSub(s.id)} disabled={deleting===s.id}>{deleting===s.id?'...':<><I.X />Résilier</>}</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   GAINS VIEW — Redesigned
══════════════════════════════════════════ */
function GainView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calDate, setCalDate] = useState(new Date());
  const [period, setPeriod] = useState('year');
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    adminApi.get('/stats')
      .then(r => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (!data) return <Empty text="Données indisponibles." />;

  const monthly = data.monthlyRevenue || [];
  const annual  = monthly.reduce((a, m) => a + m.revenue, 0);
  const last3   = monthly.slice(-3).reduce((a, m) => a + m.revenue, 0);
  const current = monthly[monthly.length - 1]?.revenue || 0;
  const prev    = monthly[monthly.length - 2]?.revenue || 0;
  const growth  = prev > 0 ? (((current - prev) / prev) * 100).toFixed(1) : null;
  const maxRev  = Math.max(...monthly.map(m => m.revenue), 1);
  const avgRev  = monthly.length ? Math.round(annual / monthly.length) : 0;
  const bestMonth = monthly.reduce((a, m) => m.revenue > (a?.revenue || 0) ? m : a, null);

  const filtered = period === 'quarter' ? monthly.slice(-3)
    : period === 'month' ? monthly.slice(-1) : monthly;

  const year = calDate.getFullYear(), month = calDate.getMonth();
  const monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const dayNames = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay + 6) % 7;
  const days = Array.from({ length: offset + daysInMonth }, (_, i) => i < offset ? null : i - offset + 1);
  const monthRev = monthly.find(m => m.year === year && m.monthNum === month + 1);
  const prevMonthRev = monthly.find(m => m.monthNum === month);
  const calGrowth = prevMonthRev?.revenue > 0
    ? (((monthRev?.revenue || 0) - prevMonthRev.revenue) / prevMonthRev.revenue * 100).toFixed(1)
    : null;

  const kpis = [
    { label:'Ce mois',       val:current, Icon:I.Calendar,   color:'teal',
      sub: growth !== null ? `${parseFloat(growth)>=0?'+':''}${growth}% vs mois préc.` : '—' },
    { label:'Trimestre',     val:last3,   Icon:I.TrendingUp, color:'indigo', sub:'3 derniers mois' },
    { label:'Total annuel',  val:annual,  Icon:I.DollarSign, color:'amber',
      sub:`${monthly.filter(m=>m.revenue>0).length} mois actifs` },
    { label:'Moy. mensuel',  val:avgRev,  Icon:I.BarChart2,  color:'purple',
      sub: bestMonth ? `Pic: ${bestMonth.month}` : '—' },
  ];

  const periodLabel = period==='year' ? '12 derniers mois' : period==='quarter' ? '3 derniers mois' : 'Ce mois';

  return (
    <div className="adm-view fade-in">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-tag">Finances</div>
          <h1 className="adm-page-title">Gains & Revenus</h1>
          <p className="adm-page-sub">Tableau de bord financier · Dinar Algérien (DZD)</p>
        </div>
        <div style={{ display:'flex', gap:6 }}>
          {[['year','12 mois'],['quarter','Trimestre'],['month','Ce mois']].map(([k,l])=>(
            <button key={k} onClick={()=>setPeriod(k)} style={{
              padding:'8px 14px', borderRadius:9, fontFamily:'var(--font)',
              fontSize:'0.78rem', fontWeight:600, cursor:'pointer', transition:'all 0.2s',
              background: period===k ? 'linear-gradient(135deg,var(--green-d),var(--green))' : 'rgba(34,197,94,0.06)',
              color: period===k ? '#020a07' : 'var(--text3)',
              border: period===k ? 'none' : '1px solid var(--border)',
              boxShadow: period===k ? '0 3px 12px rgba(34,197,94,0.25)' : 'none',
            }}>{l}</button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div className="gain-kpi-row">
        {kpis.map((k, i) => (
          <div className={`gain-kpi gain-kpi--${k.color}`} key={i}>
            <div className="gain-kpi__top">
              <div className="gain-kpi__icon"><k.Icon /></div>
              {i===0 && growth!==null && (
                <span className={`gain-badge ${parseFloat(growth)>=0?'up':'down'}`}>
                  {parseFloat(growth)>=0?'↑':'↓'} {Math.abs(growth)}%
                </span>
              )}
            </div>
            <div className="gain-kpi__val">{k.val.toLocaleString('fr-DZ')}</div>
            <div className="gain-kpi__currency">DZD</div>
            <div className="gain-kpi__label">{k.label}</div>
            <div className="gain-kpi__sub">{k.sub}</div>
            <div className="gain-kpi__bar"><div className="gain-kpi__bar-fill" style={{ width:`${Math.min(100,annual>0?(k.val/annual)*100:0)}%` }}/></div>
          </div>
        ))}
      </div>

      {/* Main 2-col layout */}
      <div className="gain-main-grid">

        {/* Left column: chart + table */}
        <div className="gain-chart-col">
          <div className="adm-chart-card" style={{ marginBottom:13 }}>
            <div className="adm-chart-header" style={{ marginBottom:14 }}>
              <div className="adm-chart-title-group">
                <div className="adm-chart-title"><I.TrendingUp />Évolution des revenus</div>
                <div className="adm-chart-subtitle">{periodLabel} · DZD</div>
              </div>
              <span style={{ fontFamily:'var(--mono)', fontSize:'0.72rem', color:'var(--text3)' }}>
                Période: <strong style={{ color:'var(--green)' }}>{filtered.reduce((a,m)=>a+m.revenue,0).toLocaleString('fr-DZ')} DZD</strong>
              </span>
            </div>
            <div className="adm-svg-wrap" style={{ height:155 }}>
              <LineChart data={filtered} color="#22c55e" height={155}/>
            </div>
          </div>

          <div className="adm-chart-card">
            <div className="adm-chart-header" style={{ marginBottom:12 }}>
              <div className="adm-chart-title"><I.BarChart2 />Détail mensuel</div>
              <span style={{ fontFamily:'var(--mono)', fontSize:'0.68rem', color:'var(--text3)' }}>{filtered.length} mois</span>
            </div>
            <div className="adm-table-wrap" style={{ border:'none', borderRadius:0 }}>
              <table className="adm-table">
                <thead><tr><th>Mois</th><th>Revenus (DZD)</th><th>Évolution</th><th>Part</th></tr></thead>
                <tbody>
                  {filtered.map((m, i) => {
                    const p2 = i>0 ? filtered[i-1].revenue : m.revenue;
                    const diff = m.revenue - p2;
                    const pct = p2>0 ? ((diff/p2)*100).toFixed(1) : '0.0';
                    const share = annual>0 ? ((m.revenue/annual)*100).toFixed(1) : '0.0';
                    return (
                      <tr key={i} onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)}>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <div style={{ width:3, height:18, borderRadius:2, background:hovered===i?'var(--green)':'rgba(34,197,94,0.2)', transition:'background 0.2s' }}/>
                            <strong style={{ fontSize:'0.83rem' }}>{m.month}</strong>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontFamily:'var(--mono)', fontWeight:700, color:m.revenue>0?'var(--green)':'var(--text3)', fontSize:'0.83rem' }}>
                            {m.revenue.toLocaleString('fr-DZ')}
                          </span>
                        </td>
                        <td>
                          {i===0
                            ? <span className="adm-muted">Premier</span>
                            : <span className={`adm-trend ${diff>=0?'up':'down'}`}>{diff>=0?'↑':'↓'} {Math.abs(pct)}%</span>}
                        </td>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <div style={{ flex:1, height:4, background:'rgba(255,255,255,0.05)', borderRadius:3, overflow:'hidden' }}>
                              <div style={{ height:'100%', width:`${(m.revenue/maxRev)*100}%`, background:'linear-gradient(90deg,var(--green-d),var(--green))', borderRadius:3, transition:'width 0.6s ease' }}/>
                            </div>
                            <span style={{ fontFamily:'var(--mono)', fontSize:'0.7rem', color:'var(--text3)', minWidth:36 }}>{share}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td><strong>Total</strong></td>
                    <td><strong style={{ fontFamily:'var(--mono)', color:'var(--green)' }}>{filtered.reduce((a,m)=>a+m.revenue,0).toLocaleString('fr-DZ')} DZD</strong></td>
                    <td colSpan="2"/>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Right column: calendar + highlights */}
        <div className="gain-right-col">
          <div className="adm-chart-card" style={{ marginBottom:13 }}>
            <div className="adm-chart-title" style={{ marginBottom:14 }}><I.Calendar />Calendrier</div>
            <div className="cal-header">
              <button className="cal-nav" onClick={()=>setCalDate(new Date(year,month-1,1))}>‹</button>
              <div className="cal-title">
                <span>{monthNames[month]} {year}</span>
                {monthRev&&<span className="cal-rev">{monthRev.revenue.toLocaleString('fr-DZ')} DZD</span>}
              </div>
              <button className="cal-nav" onClick={()=>setCalDate(new Date(year,month+1,1))}>›</button>
            </div>
            {calGrowth!==null&&(
              <div className="cal-trend">
                {parseFloat(calGrowth)>=0
                  ? <span className="trend-up">↑ +{calGrowth}% vs mois précédent</span>
                  : <span className="trend-down">↓ {calGrowth}% vs mois précédent</span>}
              </div>
            )}
            <div className="cal-grid">
              {dayNames.map(d=><div key={d} className="cal-day-name">{d}</div>)}
              {days.map((d,i)=>{
                const isToday=d&&new Date().getDate()===d&&new Date().getMonth()===month&&new Date().getFullYear()===year;
                return <div key={i} className={`cal-day ${!d?'empty':''} ${isToday?'today':''}`}>{d&&<span>{d}</span>}</div>;
              })}
            </div>
          </div>

          {bestMonth&&(
            <div style={{ background:'linear-gradient(135deg,rgba(34,197,94,0.08),rgba(34,197,94,0.02))', border:'1px solid rgba(34,197,94,0.2)', borderRadius:'var(--radius)', padding:'16px 18px', marginBottom:13 }}>
              <div style={{ fontSize:'0.6rem', fontFamily:'var(--mono)', color:'var(--green)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:8, display:'flex', alignItems:'center', gap:6 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                Meilleur mois
              </div>
              <div style={{ fontFamily:'var(--font-head)', fontSize:'1.05rem', fontWeight:700, marginBottom:4 }}>{bestMonth.month}</div>
              <div style={{ fontFamily:'var(--mono)', fontSize:'0.88rem', color:'var(--green)', fontWeight:700 }}>{bestMonth.revenue.toLocaleString('fr-DZ')} DZD</div>
            </div>
          )}

          <div className="adm-chart-card">
            <div style={{ fontSize:'0.62rem', fontFamily:'var(--mono)', color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:14 }}>Indicateurs clés</div>
            {[
              { l:'Total annuel',     v:`${annual.toLocaleString('fr-DZ')} DZD`,   c:'var(--green)' },
              { l:'Moy. mensuelle',   v:`${avgRev.toLocaleString('fr-DZ')} DZD`,   c:'var(--text)' },
              { l:'Mois actifs',      v:`${monthly.filter(m=>m.revenue>0).length} / ${monthly.length}`, c:'var(--text)' },
              { l:'Croissance M/M',   v:growth!==null?`${parseFloat(growth)>=0?'+':''}${growth}%`:'—',
                c:growth!==null?(parseFloat(growth)>=0?'var(--green)':'var(--red)'):'var(--text3)' },
            ].map((s,i)=>(
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 0', borderBottom:i<3?'1px solid rgba(34,197,94,0.05)':'none' }}>
                <span style={{ fontSize:'0.79rem', color:'var(--text3)' }}>{s.l}</span>
                <strong style={{ fontFamily:'var(--mono)', fontSize:'0.79rem', color:s.c }}>{s.v}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   DATA FILES VIEW
══════════════════════════════════════════ */
function DataFilesView() {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [msg, setMsg] = useState({});
  const load = useCallback(()=>{ setLoading(true); adminApi.get('/client-uploads').then(r=>{ setUploads(r.data.uploads||[]); setLoading(false); }).catch(()=>setLoading(false)); },[]);
  useEffect(()=>{ load(); },[load]);

  const downloadFile = async (uploadId, fileName) => {
    setDownloadingId(uploadId);
    try {
      const res = await adminApi.get(`/client-uploads/${uploadId}/download`, { responseType:'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url; link.setAttribute('download', fileName);
      document.body.appendChild(link); link.click(); link.remove();
      window.URL.revokeObjectURL(url);
      setMsg(m=>({...m,[uploadId]:'✅ Téléchargé !'}));
      setTimeout(()=>setMsg(m=>({...m,[uploadId]:''})), 2500);
    } catch(err) { setMsg(m=>({...m,[uploadId]:'❌ '+(err.response?.data?.error||err.message)})); }
    finally { setDownloadingId(null); }
  };

  const archiveUpload = async (id) => {
    if (!window.confirm('Supprimer ce fichier ?')) return;
    setDeleting(id);
    try { await adminApi.delete(`/client-uploads/${id}`); load(); }
    catch { alert("Erreur lors de l'archivage."); }
    finally { setDeleting(null); }
  };

  const fmtSize = b => !b?'—':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(1)+' MB';
  const fmtDate = d => d?new Date(d).toLocaleDateString('fr-FR',{day:'2-digit',month:'short',year:'numeric'}):'—';
  const statusStyle = { pending:{bg:'rgba(251,191,36,0.1)',color:'#fbbf24',label:'En attente'}, processed:{bg:'rgba(34,197,94,0.1)',color:'#22c55e',label:'Traité'}, archived:{bg:'rgba(107,114,128,0.1)',color:'#6b7280',label:'Archivé'} };

  return (
    <div className="adm-view fade-in">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-tag">Données</div>
          <h1 className="adm-page-title">Data Clients</h1>
          <p className="adm-page-sub">{uploads.length} fichier(s) uploadé(s) par les clients.</p>
        </div>
      </div>
      {loading?<Loader/>:uploads.length===0?<Empty text="Aucun fichier uploadé par les clients pour l'instant."/>:(
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>Fichier</th><th>Client</th><th>Entreprise</th><th>Taille</th><th>Type</th><th>Date</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              {uploads.map(u=>{
                const ss = statusStyle[u.status]||statusStyle.pending;
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="adm-file-cell">
                        <div className="adm-file-icon"><I.FileText /></div>
                        <span className="adm-file-name">{u.fileName}</span>
                      </div>
                    </td>
                    <td>
                      <div className="adm-client-cell">
                        <div className="adm-mini-avatar">{u.clientName?.[0]}</div>
                        <div>
                          <div>{u.clientName}</div>
                          <div className="adm-muted" style={{ fontSize:'0.68rem', fontFamily:'var(--mono)' }}>{u.clientEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td className="adm-muted">{u.company||'—'}</td>
                    <td className="adm-muted mono">{fmtSize(u.fileSize)}</td>
                    <td><span style={{ textTransform:'uppercase', fontSize:'0.7rem', fontWeight:700, color:'var(--green)', fontFamily:'var(--mono)' }}>{u.fileType}</span></td>
                    <td className="adm-muted">{fmtDate(u.uploadedAt)}</td>
                    <td><span style={{ padding:'3px 10px', borderRadius:20, fontSize:'0.68rem', fontWeight:600, background:ss.bg, color:ss.color }}>{ss.label}</span></td>
                    <td>
                      <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                        <div style={{ display:'flex', gap:6 }}>
                          <button onClick={()=>downloadFile(u.id,u.fileName)} disabled={downloadingId===u.id} className="adm-btn-action">
                            <I.Download />{downloadingId===u.id?'...':'Télécharger'}
                          </button>
                          <button className="adm-btn-del" onClick={()=>archiveUpload(u.id)} disabled={deleting===u.id}>{deleting===u.id?'...':<I.Trash2 />}</button>
                        </div>
                        {msg[u.id]&&<span style={{ fontSize:'0.68rem', color:msg[u.id].startsWith('✅')?'#22c55e':'#f87171' }}>{msg[u.id]}</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   RESULTS VIEW
══════════════════════════════════════════ */
function ResultsView() {
  const [tab, setTab] = useState('manual');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [message, setMessage] = useState('');
  const [metrics, setMetrics] = useState({ hitAt10:'', ndcgAt10:'', mapAt10:'', coverage:'', diversity:'', latencyMs:'' });
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  const [histSending, setHistSending] = useState(null);
  const [histSent, setHistSent] = useState({});
  const [histMsgs, setHistMsgs] = useState({});
  const [histStatus, setHistStatus] = useState({});
  const [copied, setCopied] = useState('');

  useEffect(()=>{ if(tab==='history'){ setHistLoading(true); adminApi.get('/results').then(r=>{ setHistory(r.data.results); setHistLoading(false); }).catch(()=>setHistLoading(false)); } },[tab]);
  useEffect(()=>{
    if(searchQuery.length<2){ setSearchResults([]); return; }
    const t=setTimeout(async()=>{ setSearching(true); try{ const res=await adminApi.get(`/clients/search?q=${encodeURIComponent(searchQuery)}`); setSearchResults(res.data.clients||[]); }catch{ setSearchResults([]); } setSearching(false); },350);
    return ()=>clearTimeout(t);
  },[searchQuery]);

  const selectClient = (client) => {
    setSelectedClient(client); setSearchQuery(''); setSearchResults([]); setSendStatus(null);
    setApiKey(client.existingApiKey||''); setEndpoint(client.existingEndpoint||'');
    setMessage(''); setMetrics({ hitAt10:'',ndcgAt10:'',mapAt10:'',coverage:'',diversity:'',latencyMs:'' });
  };
  const generateApiKey = () => { const c='abcdefghijklmnopqrstuvwxyz0123456789'; setApiKey('rsk_'+Array.from({length:32},()=>c[Math.floor(Math.random()*c.length)]).join('')); };
  const generateEndpoint = () => { if(selectedClient) setEndpoint(`https://api.recsys-ai.io/v1/recommend/${selectedClient.id.slice(0,8)}`); };

  const sendManual = async () => {
    if(!selectedClient) return setSendStatus({ok:false,text:'Sélectionnez un client.'});
    if(!apiKey.trim()) return setSendStatus({ok:false,text:'La clé API est requise.'});
    if(!endpoint.trim()) return setSendStatus({ok:false,text:"L'endpoint est requis."});
    setSending(true); setSendStatus(null);
    const bm={};
    if(metrics.hitAt10) bm.hitAt10=parseFloat(metrics.hitAt10)/100;
    if(metrics.ndcgAt10) bm.ndcgAt10=parseFloat(metrics.ndcgAt10)/100;
    if(metrics.mapAt10) bm.mapAt10=parseFloat(metrics.mapAt10)/100;
    if(metrics.coverage) bm.coverage=parseFloat(metrics.coverage)/100;
    if(metrics.diversity) bm.diversity=parseFloat(metrics.diversity)/100;
    if(metrics.latencyMs) bm.latencyMs=parseInt(metrics.latencyMs);
    try {
      const res=await adminApi.post('/results/send-manual',{ userId:selectedClient.id, apiKey:apiKey.trim(), endpoint:endpoint.trim(), metrics:Object.keys(bm).length>0?bm:null, customMessage:message.trim()||null });
      setSendStatus({ ok:true, text:res.data.emailSent?`✉ Email envoyé à ${res.data.clientEmail}`:'📋 Notification enregistrée (email non configuré)' });
      setSelectedClient(c=>({...c,alreadySent:true,lastSentAt:new Date().toISOString()}));
    } catch(err) { setSendStatus({ok:false,text:'❌ '+(err.response?.data?.error||err.message)}); }
    finally { setSending(false); }
  };

  const sendHistResult = async (r) => {
    setHistSending(r.userId);
    try {
      const res=await adminApi.post('/results/send',{ userId:r.userId, customMessage:histMsgs[r.userId]||'' });
      setHistSent(s=>({...s,[r.userId]:true}));
      setHistStatus(s=>({...s,[r.userId]:res.data.emailSent?'✉ Email envoyé':'📋 Notification enregistrée'}));
      setTimeout(()=>setHistSent(s=>({...s,[r.userId]:false})), 5000);
    } catch(err) { setHistStatus(s=>({...s,[r.userId]:'❌ '+(err.response?.data?.error||err.message)})); }
    finally { setHistSending(null); }
  };

  const copy = (text, key) => { navigator.clipboard.writeText(text); setCopied(key); setTimeout(()=>setCopied(''), 2000); };

  const cardStyle = { background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', overflow:'hidden' };
  const sectionStyle = { padding:'16px 22px', borderBottom:'1px solid rgba(34,197,94,0.05)' };
  const labelStyle = { fontSize:'0.7rem', color:'var(--text3)', display:'block', marginBottom:6 };

  return (
    <div className="adm-view fade-in">
      <div className="adm-page-header">
        <div>
          <div className="adm-page-tag">Résultats</div>
          <h1 className="adm-page-title">Envoi des Résultats</h1>
          <p className="adm-page-sub">Recherchez un client, configurez son API et envoyez ses résultats.</p>
        </div>
      </div>

      <div style={{ display:'flex', gap:7, marginBottom:22 }}>
        {[['manual','⟡ Envoi Manuel'],['history','📋 Historique']].map(([k,label])=>(
          <button key={k} onClick={()=>setTab(k)} style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'9px 20px', borderRadius:10, fontWeight:700, fontSize:'0.82rem', fontFamily:'var(--font)', cursor:'pointer', transition:'all 0.2s', background:tab===k?'linear-gradient(135deg,var(--green-d),var(--green))':'rgba(255,255,255,0.03)', color:tab===k?'#04100a':'var(--text3)', border:tab===k?'none':'1px solid var(--border)', boxShadow:tab===k?'0 4px 14px rgba(34,197,94,0.25)':'none' }}>{label}</button>
        ))}
      </div>

      {tab==='manual'&&(
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div style={cardStyle}>
            <div style={sectionStyle}>
              <p style={{ fontSize:'0.78rem', fontWeight:700, color:'var(--green)', marginBottom:12, display:'flex', alignItems:'center', gap:7 }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>Rechercher un Client</p>
              <div style={{ position:'relative' }}>
                <input className="adm-message-input" placeholder="Tapez un nom, email ou entreprise..." value={searchQuery} onChange={e=>{ setSearchQuery(e.target.value); setSelectedClient(null); }} style={{ paddingLeft:14 }}/>
                {searching&&<span style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', color:'var(--green)', display:'flex' }}><span className="adm-loader-spin"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg></span></span>}
              </div>
              {searchResults.length>0&&(
                <div style={{ marginTop:8, border:'1px solid var(--border)', borderRadius:10, background:'rgba(6,12,8,0.98)', overflow:'hidden' }}>
                  {searchResults.map((c,i)=>(
                    <div key={c.id} onClick={()=>selectClient(c)} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 14px', cursor:'pointer', borderBottom:i<searchResults.length-1?'1px solid rgba(34,197,94,0.04)':'none', transition:'background 0.15s' }} onMouseEnter={e=>e.currentTarget.style.background='rgba(34,197,94,0.07)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div className="adm-mini-avatar" style={{ width:34, height:34 }}>{c.fullName?.[0]}</div>
                        <div>
                          <p style={{ fontSize:'0.86rem', fontWeight:700, margin:0 }}>{c.fullName}</p>
                          <p style={{ fontSize:'0.7rem', color:'var(--text3)', margin:0, fontFamily:'var(--mono)' }}>{c.email}</p>
                        </div>
                      </div>
                      <div>
                        {c.isSubscribed&&c.subscriptionPlan&&<span className="adm-status-pill teal"><I.Check />{c.subscriptionPlan}</span>}
                        {!c.isSubscribed&&<span className="adm-status-pill inactive"><I.X />Sans abonnement</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {searchQuery.length>=2&&!searching&&searchResults.length===0&&<p style={{ fontSize:'0.78rem', color:'var(--text3)', marginTop:8, textAlign:'center' }}>Aucun client trouvé pour « {searchQuery} »</p>}
            </div>
          </div>

          {selectedClient&&(
            <div style={{ ...cardStyle, borderColor:'rgba(34,197,94,0.25)' }}>
              <div style={{ ...sectionStyle, background:'rgba(34,197,94,0.03)' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div className="adm-mini-avatar" style={{ width:40, height:40, fontSize:'1rem' }}>{selectedClient.fullName?.[0]}</div>
                    <div>
                      <p style={{ fontWeight:700, margin:0 }}>{selectedClient.fullName}</p>
                      <p style={{ fontSize:'0.7rem', color:'var(--text3)', margin:0, fontFamily:'var(--mono)' }}>{selectedClient.email}</p>
                      {selectedClient.company&&<p style={{ fontSize:'0.69rem', color:'var(--text4)', margin:0 }}>{selectedClient.company}</p>}
                    </div>
                  </div>
                  <button onClick={()=>{ setSelectedClient(null); setApiKey(''); setEndpoint(''); setMessage(''); setMetrics({ hitAt10:'',ndcgAt10:'',mapAt10:'',coverage:'',diversity:'',latencyMs:'' }); setSendStatus(null); }} style={{ fontSize:'0.73rem', color:'var(--text3)', background:'none', border:'none', cursor:'pointer', textDecoration:'underline' }}>✕ Changer</button>
                </div>
              </div>

              <div style={sectionStyle}>
                <p style={{ fontSize:'0.7rem', color:'var(--green)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:14, display:'flex', alignItems:'center', gap:6 }}><I.Key />Credentials API</p>
                {[['apiKey','Clé API','rsk_xxxxxx...', apiKey, setApiKey, generateApiKey, 'apikey'],['endpoint','Endpoint','https://api.recsys-ai.io/...', endpoint, setEndpoint, generateEndpoint, 'ep']].map(([id,label,ph,val,setter,gen,cpKey])=>(
                  <div key={id} style={{ marginBottom:12 }}>
                    <label style={labelStyle}>{label}</label>
                    <div style={{ display:'flex', gap:8 }}>
                      <input className="adm-message-input" placeholder={ph} value={val} onChange={e=>setter(e.target.value)} style={{ flex:1, fontFamily:'var(--mono)', fontSize:'0.78rem' }}/>
                      <button onClick={gen} className="adm-btn-action"><I.RefreshCw />Générer</button>
                      <button onClick={()=>copy(val,cpKey)} style={{ padding:'8px 10px', borderRadius:8, background:'rgba(255,255,255,0.04)', border:'1px solid var(--border)', color:'var(--text3)', cursor:'pointer', display:'flex', alignItems:'center' }}>{copied===cpKey?<I.Check />:<I.Copy />}</button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={sectionStyle}>
                <p style={{ fontSize:'0.7rem', color:'var(--green)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:14, display:'flex', alignItems:'center', gap:6 }}><I.BarChart2 />Métriques <span style={{ color:'var(--text4)', fontWeight:400, textTransform:'none', letterSpacing:'normal' }}>(optionnel — en %)</span></p>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
                  {[['hitAt10','Hit@10','82.5'],['ndcgAt10','NDCG@10','74.3'],['mapAt10','MAP@10','68.1'],['coverage','Coverage','88.0'],['diversity','Diversity','79.5'],['latencyMs','Latence ms','42']].map(([key,label,ph])=>(
                    <div key={key}>
                      <label style={labelStyle}>{label}</label>
                      <input type="number" className="adm-message-input" placeholder={`ex: ${ph}`} value={metrics[key]} onChange={e=>setMetrics(m=>({...m,[key]:e.target.value}))} style={{ width:'100%', textAlign:'center' }}/>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ padding:'16px 22px' }}>
                <label style={labelStyle}>Message personnalisé (optionnel)</label>
                <textarea className="adm-message-input" placeholder="Bonjour ! Votre modèle est prêt..." value={message} onChange={e=>setMessage(e.target.value)} rows={3} style={{ width:'100%', resize:'vertical', lineHeight:1.5 }}/>
                {sendStatus&&<div style={{ padding:'10px 16px', borderRadius:9, fontSize:'0.82rem', marginTop:12, background:sendStatus.ok?'rgba(34,197,94,0.07)':'rgba(248,113,113,0.07)', border:`1px solid ${sendStatus.ok?'rgba(34,197,94,0.2)':'rgba(248,113,113,0.2)'}`, color:sendStatus.ok?'#4ade80':'#f87171' }}>{sendStatus.text}</div>}
                <div style={{ display:'flex', justifyContent:'flex-end', marginTop:14 }}>
                  <button className={`adm-send-btn ${sendStatus?.ok?'sent':''}`} onClick={sendManual} disabled={sending}>
                    {sending?<><span className="adm-loader-spin"><I.RefreshCw /></span>Envoi...</>:sendStatus?.ok?<><I.Check />Envoyé !</>:<><I.Send />Envoyer à ce client</>}
                  </button>
                </div>
              </div>
            </div>
          )}

          {!selectedClient&&searchQuery.length<2&&(
            <div className="adm-empty">
              <div className="adm-empty-icon" style={{width:52,height:52,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
              </div>
              <p>Recherchez un client par son nom, email ou entreprise pour commencer.</p>
            </div>
          )}
        </div>
      )}

      {tab==='history'&&(
        histLoading?<Loader/>:history.length===0?<Empty text="Aucun résultat auto. Les clients doivent uploader leurs données."/>:(
          <div className="adm-results-list">
            {history.map((r,i)=>(
              <div className="adm-result-card" key={i}>
                <div className="adm-result-header">
                  <div className="adm-result-client">
                    <div className="adm-mini-avatar" style={{ width:36, height:36 }}>{r.clientName?.[0]}</div>
                    <div>
                      <p className="adm-result-name">{r.clientName}</p>
                      <p className="adm-result-email">{r.clientEmail}</p>
                      {r.company&&<p className="adm-result-company">{r.company}</p>}
                    </div>
                  </div>
                  <div className="adm-result-meta">
                    {r.fileName&&<div className="adm-result-file"><I.FileText /><span>{r.fileName}</span></div>}
                    {r.completedAt&&<div className="adm-result-file"><I.Calendar /><span>{new Date(r.completedAt).toLocaleDateString('fr-FR')}</span></div>}
                    {r.resultsSent&&<span className="adm-status-pill teal" style={{ fontSize:'0.65rem' }}><I.Check />Déjà envoyé</span>}
                  </div>
                </div>
                {r.metrics&&(
                  <div className="adm-result-metrics">
                    {[['Hit@10',(r.metrics.hitAt10*100).toFixed(1)+'%'],['NDCG@10',(r.metrics.ndcgAt10*100).toFixed(1)+'%'],['MAP@10',(r.metrics.mapAt10*100).toFixed(1)+'%'],['Latence',r.metrics.latencyMs+'ms']].map(([k,v])=>(
                      <div className="adm-mini-metric" key={k}>
                        <span className="adm-mini-metric-val">{v}</span>
                        <span className="adm-mini-metric-key">{k}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="adm-result-api">
                  {[['🔑 Clé API',r.apiKey,`key-${i}`,'I.Key'],['🌐 Endpoint',r.endpoint,`ep-${i}`,'I.Globe']].map(([label,val,key])=>(
                    <div className="adm-api-row" key={key}>
                      <span className="adm-api-label">{label}</span>
                      <div className="adm-api-code"><code>{val}</code><button className="adm-copy-btn" onClick={()=>copy(val,key)}>{copied===key?<I.Check />:<I.Copy />}</button></div>
                    </div>
                  ))}
                </div>
                <div className="adm-result-send">
                  <div style={{ flex:1 }}>
                    <input className="adm-message-input" placeholder="Message personnalisé..." value={histMsgs[r.userId]||''} onChange={e=>setHistMsgs(m=>({...m,[r.userId]:e.target.value}))}/>
                    {histStatus[r.userId]&&<p style={{ fontSize:'0.78rem', marginTop:6, color:histStatus[r.userId].startsWith('❌')?'#f87171':'#4ade80' }}>{histStatus[r.userId]}</p>}
                  </div>
                  <button className={`adm-send-btn ${histSent[r.userId]?'sent':''}`} onClick={()=>sendHistResult(r)} disabled={histSending===r.userId||histSent[r.userId]}>
                    {histSent[r.userId]?<><I.Check />Envoyé</>:histSending===r.userId?'⏳...':(<><I.Send />Renvoyer</>)}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   SHARED COMPONENTS
══════════════════════════════════════════ */
function Loader() {
  return (
    <div className="adm-loader">
      <span className="adm-loader-spin">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
      </span>
      Chargement...
    </div>
  );
}
function Empty({ text }) {
  return (
    <div className="adm-empty">
      <div className="adm-empty-icon">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></svg>
      </div>
      <p>{text}</p>
    </div>
  );
}

/* ══════════════════════════════════════════
   ADMIN DASHBOARD MAIN
══════════════════════════════════════════ */
export default function AdminDashboard() {
  const [active, setActive] = useState('stats');
  const [viewKey, setViewKey] = useState(0);
  const { admin, logout } = useAdmin();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/admin'); };
  const handleSetActive = (tab) => { setActive(tab); setViewKey(k=>k+1); };

  const views = {
    stats:         <StatsView         key={`stats-${viewKey}`}/>,
    clients:       <ClientsView       key={`clients-${viewKey}`}/>,
    subscriptions: <SubscriptionsView key={`subscriptions-${viewKey}`}/>,
    gain:          <GainView          key={`gain-${viewKey}`}/>,
    datafiles:     <DataFilesView     key={`datafiles-${viewKey}`}/>,
    results:       <ResultsView       key={`results-${viewKey}`}/>,
  };

  const breadcrumbs = { stats:'Statistiques', clients:'Clients', subscriptions:'Abonnements', gain:'Gains & Revenus', datafiles:'Data Clients', results:'Envoi Résultats' };

  const now = new Date();
  const dateStr = now.toLocaleDateString('fr-FR', { weekday:'short', day:'2-digit', month:'short', year:'numeric' });

  return (
    <div className="adm-root">
      <AdminSidebar active={active} setActive={handleSetActive} admin={admin} onLogout={handleLogout}/>
      <main className="adm-main">
        <div className="adm-topbar">
          <span className="adm-breadcrumb">
            <span>Dashboard</span>
            <span className="adm-breadcrumb-sep">›</span>
            <strong>{breadcrumbs[active]}</strong>
          </span>
          <div className="adm-topbar-right">
            <span className="adm-topbar-date">{dateStr}</span>
            <span className="adm-topbar-admin"><I.User />{admin?.email}</span>
            <span className="adm-status-dot"/>
          </div>
        </div>
        <div className="adm-content">{views[active]}</div>
      </main>
    </div>
  );
}
