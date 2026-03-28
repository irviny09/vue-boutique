import apiClient from './client';

/**
 * @typedef {Object} UsuarioDTO
 * @property {number} usuarioId
 * @property {string} nombre
 * @property {string} apellidoPaterno
 * @property {string} telefono
 * @property {string} email
 * 
 * @typedef {Object} VentaDTO
 * @property {number} ventaId
 * @property {string} fechaVenta
 * @property {number} total
 * @property {string} estado
 * @property {Array} detalles
 */

export const userService = {
  // Obtener el perfil del usuario logueado
  getProfile: async () => {
    const response = await apiClient.get('/api/usuario/perfil');
    return response.data; // UsuarioDTO
  },

  // Obtener todos los usuarios (Admin)
  getAllUsers: async () => {
    const response = await apiClient.get('/api/usuario/todos');
    return response.data;
  },

  // Actualizar el perfil del usuario logueado
  updateProfile: async (userData) => {
    const response = await apiClient.put('/api/usuario/actualizar', userData);
    return response.data; // Success
  },

  // Obtener el historial de compras
  getOrders: async () => {
    const response = await apiClient.get('/api/ventas/mis-compras');
    return response.data; // List<VentaDTO>
  },

  // Obtener favoritos/wishlist
  getWishlist: async () => {
    const response = await apiClient.get('/api/wishlist');
    return response.data; // List<ProductosDTO>
  },

  // Alternar favorito (agregar/quitar)
  toggleWishlist: async (prodId) => {
    const response = await apiClient.post(`/api/wishlist/toggle/${prodId}`);
    return response.data; // Updated Wishlist
  }
};
