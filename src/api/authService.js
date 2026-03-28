import apiClient from './client';

/**
 * @typedef {Object} LoginDTO
 * @property {string} email
 * @property {string} password
 * 
 * @typedef {Object} RegisterDTO
 * @property {string} nombre
 * @property {string} apellidoPaterno
 * @property {string} email
 * @property {string} password
 * @property {string} telefono
 */

export const authService = {
  login: async (credentials) => {
    // El backend espera 'username' en lugar de 'email' en LoginDTO
    const payload = {
      username: credentials.email,
      password: credentials.password
    };
    const response = await apiClient.post('/api/auth/login', payload);
    return response.data; // TokenDTO: { token: '...' }
  },

  register: async (userData) => {
    // El backend espera 'apell' en lugar de 'apellidoPaterno' en RegisterDTO
    const payload = {
      nombre: userData.nombre,
      apell: userData.apellidoPaterno,
      email: userData.email,
      password: userData.password,
      telefono: userData.telefono
    };
    const response = await apiClient.post('/api/auth/register', payload);
    return response.data; // User + JWT
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};
