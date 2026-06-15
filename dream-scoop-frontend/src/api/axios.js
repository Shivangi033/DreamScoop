import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true, // send cookies with every request
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach token from localStorage as Bearer if cookie isn't working (dev fallback)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ds_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global 401 handler — clear token and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const isAuthRoute = err.config.url.includes('/auth/');
      if (!isAuthRoute) {
        localStorage.removeItem('ds_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;