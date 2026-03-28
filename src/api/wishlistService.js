import apiClient from './client';

export const wishlistService = {
  // Alternar favorito (añadir/quitar)
  toggle: async (productoId) => {
    const response = await apiClient.post(`/api/wishlist/toggle/${productoId}`);
    return response.data;
  },

  // Obtener solo IDs de productos en wishlist
  getIds: async () => {
    const response = await apiClient.get('/api/wishlist/ids');
    return response.data;
  }
};
