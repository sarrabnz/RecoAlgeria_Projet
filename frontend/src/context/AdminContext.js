import React, { createContext, useContext, useState, useEffect } from 'react';
import adminApi from '../hooks/useAdminApi';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem('recsys_admin_token');
    if (!token) { setLoading(false); return; }
    adminApi.get('/me')
      .then(r => setAdmin(r.data))
      .catch(() => sessionStorage.removeItem('recsys_admin_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await adminApi.post('/login', { email, password });
    sessionStorage.setItem('recsys_admin_token', res.data.token);
    setAdmin(res.data.admin);
    return res.data;
  };

  const logout = () => {
    sessionStorage.removeItem('recsys_admin_token');
    setAdmin(null);
  };

  return (
    <AdminContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export const useAdmin = () => useContext(AdminContext);
