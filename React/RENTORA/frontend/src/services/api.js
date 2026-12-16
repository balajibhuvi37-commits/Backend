import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const ASSET_BASE_URL = import.meta.env.VITE_ASSET_BASE_URL || '';

export const TOKEN_STORAGE_KEY = 'rentora_token';
export const USER_STORAGE_KEY = 'rentora_user';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hasToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
      if (hasToken && !error.config?.url?.includes('/auth/login')) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        window.dispatchEvent(new Event('rentora:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  const data = error.response?.data;
  if (data) {
    if (Array.isArray(data.details) && data.details.length > 0) {
      return data.details.join(' • ');
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
  }
  if (error.response?.status === 500) {
    return 'Backend server is unavailable (HTTP 500). Please make sure MongoDB and the Rust backend (port 8080) are running.';
  }
  if (error.message === 'Network Error') {
    return 'Unable to reach the RENTORA server. Please check that the backend is running.';
  }
  return error.message || fallback;
}

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) {
    return url;
  }
  if (ASSET_BASE_URL) {
    return `${ASSET_BASE_URL.replace(/\/$/, '')}${url.startsWith('/') ? url : `/${url}`}`;
  }
  return url;
}

export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export default api;
