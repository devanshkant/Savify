import axios from 'axios';

/**
 * Centralized Axios instance for the Savify frontend.
 *
 * Every request automatically:
 *  1. Uses the base URL from .env (VITE_API_URL)
 *  2. Attaches the JWT from localStorage in the Authorization header
 *  3. Redirects to /auth on a 401 Unauthorized response
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request Interceptor — attach JWT token ─────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor — handle 401 globally ─────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      const isAuthRequest = ['/api/auth/login', '/api/auth/register'].some(
        (url) => requestUrl === url || requestUrl.endsWith(url)
      );
      if (!isAuthRequest) {
        ['token', 'userId', 'role', 'userName'].forEach((key) => localStorage.removeItem(key));
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
