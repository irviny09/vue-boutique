import apiClient from './client';

export const ventaService = {
  // Realizar pedido
  checkout: async (metodoPago = 'Tarjeta de Crédito') => {
    const response = await apiClient.post(`/api/ventas/checkout?metodoPago=${metodoPago}`);
    return response.data;
  },

  // Ver historial del cliente
  getHistory: async () => {
    const response = await apiClient.get('/api/ventas/mis-compras');
    return response.data;
  },

  // Ver todos los pedidos (Admin)
  getAllOrders: async () => {
    const response = await apiClient.get('/api/ventas/todas');
    return response.data;
  }
};
