import axios from 'axios';

// Determine API URL based on environment
const getBaseURL = () => {
  // Development (local testing)
  if (import.meta.env.DEV) {
    return import.meta.env.VITE_API_URL || 'http://localhost:5000';
  }
  
  // Production (Vercel)
  return import.meta.env.VITE_API_URL || 'https://hacker-news-mc8izinzyd-ayush-dhakres-pr.onrender.com';
};

const api = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Log API URL for debugging (remove in production)
console.log('API Base URL:', api.defaults.baseURL);

// Add JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.config?.url, error.response?.status);
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;