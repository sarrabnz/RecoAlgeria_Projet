import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../hooks/useApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    // Token stocké en sessionStorage (plus sûr que localStorage)
    const token = sessionStorage.getItem('recsys_token');
    if (!token) { setLoading(false); return; }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
    } catch {
      sessionStorage.removeItem('recsys_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    sessionStorage.setItem('recsys_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (data) => {
    const res = await api.post('/auth/register', data);
    // Pas de connexion automatique — attend la vérification email
    return res.data;
  };

  const logout = async () => {
    try {
      // Invalider le token côté serveur (blacklist)
      await api.post('/auth/logout');
    } catch (e) {
      console.warn('Logout server error:', e.message);
    } finally {
      sessionStorage.removeItem('recsys_token');
      setUser(null);
    }
  };

  const forgotPassword = async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  };

  const refreshUser = loadUser;

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, forgotPassword, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
