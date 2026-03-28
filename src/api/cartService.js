import apiClient from './client';

/**
 * @typedef {Object} CarritoDTO
 * @property {number} carritoId
 * @property {number} productoId
 * @property {string} nombreProducto
 * @property {string} imagenUrl
 * @property {number} precio
 * @property {number} varianteId
 * @property {string} talla
 * @property {string} color
 * @property {number} cantidad
 * @property {number} subtotal
 */

export const cartService = {
  // Obtener el carrito del usuario logueado
  getCart: async () => {
    const response = await apiClient.get('/api/carrito');
    return response.data; // CarritoDTO
  },

  // Agregar variante al carrito
  addToCart: async (varianteId, cantidad) => {
    const response = await apiClient.post('/api/carrito/agregar', { varianteId, cantidad });
    return response.data; // Updated Cart
  },

  // Actualizar cantidad
  updateQuantity: async (id, cantidad) => {
    const response = await apiClient.put(`/api/carrito/update/${id}?cantidad=${cantidad}`);
    return response.data;
  },

  // Eliminar ítem del carrito
  removeFromCart: async (id) => {
    const response = await apiClient.delete(`/api/carrito/eliminar/${id}`);
    return response.data; // Success/Fail
  },

  // Vaciar el carrito
  clearCart: async () => {
    const response = await apiClient.delete('/api/carrito/limpiar');
    return response.data; // Success
  }
};
