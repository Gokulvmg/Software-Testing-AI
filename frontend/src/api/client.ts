import axios from 'axios';

// Use empty string in dev so Vite proxy handles /api -> localhost:8000
const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : 'http://localhost:8000');

console.log('[API CLIENT] Initialization:');
console.log('  - VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('  - DEV mode:', import.meta.env.DEV);
console.log('  - Using baseURL:', API_BASE_URL);
console.log('  - Full API endpoint example: ' + (API_BASE_URL || 'http://localhost:3000') + '/api/auth/login');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    console.log('[API CLIENT] Outgoing request:', config.method?.toUpperCase(), config.url);
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('[API CLIENT] Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => {
    console.log('[API CLIENT] Response received:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('[API CLIENT] Response error:', error.message);
    console.error('[API CLIENT] Error details:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data
    });
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
