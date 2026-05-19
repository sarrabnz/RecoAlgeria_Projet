import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminProvider, useAdmin } from './context/AdminContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import NotFound from './pages/NotFound';
import ResetPassword from './pages/ResetPassword';
import EmailVerification from './pages/EmailVerification';
import Documentation from './pages/Documentation';
import LegalPage from './pages/LegalPage';
import { Brain } from 'lucide-react';

function PageLoader() {
  return (
    <div style={{
      display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
      height:'100vh',background:'#0a0a0f',gap:'16px',fontFamily:'Syne,sans-serif'
    }}>
      <div style={{
        width:'52px',height:'52px',borderRadius:'14px',
        background:'linear-gradient(135deg,#8b5cf6,#6d28d9)',
        display:'flex',alignItems:'center',justifyContent:'center',
        animation:'pulse 1.5s ease-in-out infinite',boxShadow:'0 0 24px rgba(139,92,246,0.35)'
      }}>
        <Brain size={26} color="#fff"/>
      </div>
      <div style={{display:'flex',gap:'6px',alignItems:'center'}}>
        {[0,1,2].map(i=>(
          <div key={i} style={{
            width:'7px',height:'7px',borderRadius:'50%',background:'#8b5cf6',
            animation:`bounce 1.2s ease-in-out ${i*0.2}s infinite`
          }}/>
        ))}
      </div>
      <style>{`
        @keyframes pulse{0%,100%{opacity:0.8;transform:scale(1)}50%{opacity:1;transform:scale(1.05)}}
        @keyframes bounce{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-8px);opacity:1}}
      `}</style>
    </div>
  );
}

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return user ? children : <Navigate to="/" replace />;
}

function AdminRoute({ children }) {
  const { admin, loading } = useAdmin();
  if (loading) return <PageLoader />;
  return admin ? children : <Navigate to="/admin" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<EmailVerification />} />
      <Route path="/docs" element={<Documentation />} />
      <Route path="/legal" element={<LegalPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AdminProvider>
    </AuthProvider>
  );
}
