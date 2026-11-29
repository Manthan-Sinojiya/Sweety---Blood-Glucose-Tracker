// src/api/api.js
// Axios instance that automatically attaches the JWT from localStorage.
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Attach token to every request if available
api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('sweety_auth');
    if (raw) {
      const { token } = JSON.parse(raw);
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore
  }
  return config;
});

export default api;
