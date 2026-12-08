import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('cc_token')) {
      localStorage.removeItem('cc_token');
      localStorage.removeItem('cc_user');
    }
    return Promise.reject(error);
  }
);

export function getImageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const uploadsBase = import.meta.env.VITE_UPLOADS_URL || '';
  return `${uploadsBase}${path}`;
}

export default api;
