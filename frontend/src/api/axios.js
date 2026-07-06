import axios from 'axios';

const api = axios.create({
  baseURL: 'https://salon-management-y94p.onrender.com/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
