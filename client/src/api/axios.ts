import axios from 'axios';

import i18n from '@/i18n';
import { queryClient } from '@/queryClient';

// A wrong password or code is a 401 or 400 on these routes, not an expired session.
const SIGN_IN_PATHS = [
  '/api/auth/login',
  '/api/auth/signup',
  '/api/auth/password/forgot',
  '/api/auth/password/reset',
  '/api/auth/google-login',
];

const isSignInRequest = (url?: string) => !!url && SIGN_IN_PATHS.some(path => url.startsWith(path));

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  config.headers['X-App-Locale'] = i18n.language === 'en' ? 'en' : 'he';

  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && !isSignInRequest(error.config?.url)) {
      queryClient.clear();
      localStorage.removeItem('user');
      localStorage.removeItem('token');

      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
