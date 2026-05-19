import axios from 'axios';

const adminApi = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/admin',
  withCredentials: true,
});

adminApi.interceptors.request.use(config => {
  const token = sessionStorage.getItem('recsys_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

adminApi.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      sessionStorage.removeItem('recsys_admin_token');
      window.location.href = '/admin';
    }
    return Promise.reject(err);
  }
);

export default adminApi;
