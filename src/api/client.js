import axios from 'axios';

// Si VITE_API_URL está vacío → URL relativa (usa el proxy de Vite)
// Si tiene valor → URL absoluta (para producción/build directo)
export const BASE_URL = import.meta.env.VITE_API_URL ?? '';


const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para añadir el token JWT a las peticiones
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Interceptor para manejar errores globales (ej. 401 si el token expira)
apiClient.interceptors.response.use((response) => {
  return response;
}, (error) => {
  if (error.response && error.response.status === 401) {
    localStorage.removeItem('token');
    // window.location.href = '/login'; // Opcional: redirección automática
  }
  return Promise.reject(error);
});

export default apiClient;
