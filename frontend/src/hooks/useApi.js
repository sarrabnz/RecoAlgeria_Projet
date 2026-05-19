import axios from 'axios';

// Utilise le proxy Vite en dev (pas de CORS), ou VITE_API_URL en prod
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

// Injecter le token depuis sessionStorage (plus sûr que localStorage)
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('recsys_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Gérer les 401 — déconnexion automatique
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      sessionStorage.removeItem('recsys_token');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export default api;
