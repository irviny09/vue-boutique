import apiClient from './client';

/**
 * @typedef {Object} ProductosDTO
 * @property {number} productoId
 * @property {string} nombre
 * @property {string} descripcion
 * @property {number} precio
 * @property {string} tipo
 * @property {string} marca
 * @property {string} imagen
 */

export const productService = {
  // Obtener todos los productos (con paginación y orden opcional)
  getProducts: async ({ page = 0, size = 10, sort = 'id,asc' } = {}) => {
    const params = { page, size, sort };
    const response = await apiClient.get('/api/productos', { params });
    return response.data; // List<ProductosDTO>
  },

  // Buscar productos por nombre o descripción
  searchProducts: async (q) => {
    const response = await apiClient.get('/api/productos/buscar', { params: { q } });
    return response.data; // List<ProductosDTO>
  },

  // Búsqueda avanzada con filtros (Precio, Marca)
  advancedSearch: async ({ q, min, max, brand } = {}) => {
    const params = {};
    if (q) params.q = q;
    if (min) params.min = min;
    if (max) params.max = max;
    if (brand) params.brand = brand;
    
    const response = await apiClient.get('/api/search', { params });
    return response.data; // List<ProductoDTO>
  },

  // Filtrar productos por departamento (Mujer, Hombre, Niños, etc.)
  getProductsByDepartment: async (deptId) => {
    const response = await apiClient.get(`/api/productos/departamento/${deptId}`);
    return response.data; // List<ProductosDTO>
  },

  // Detalle completo del producto
  getProduct: async (id) => {
    const response = await apiClient.get(`/api/producto/${id}`);
    return response.data; // ProductoDTO (Detalle completo)
  },

  // Listado de departamentos
  getDepartments: async () => {
    const response = await apiClient.get('/api/departamentos');
    return response.data; // List<DepartamentoDTO>
  },

  // Listado de tipos
  getTypes: async () => {
    const response = await apiClient.get('/api/tipos');
    return response.data; // List<TipoDTO>
  },

  // Listado de marcas
  getBrands: async () => {
    const response = await apiClient.get('/api/marcas');
    return response.data; // List<MarcaDTO>
  },

  // Listado de colores
  getColors: async () => {
    const response = await apiClient.get('/api/colores');
    return response.data; // List<ColorDTO>
  },

  // Listado de tallas
  getSizes: async () => {
    const response = await apiClient.get('/api/tallas');
    return response.data; // List<TallaDTO>
  },

  // Crear producto
  createProduct: async (product) => {
    const response = await apiClient.post('/api/productos', product);
    return response.data;
  },

  // Actualizar producto
  updateProduct: async (id, product) => {
    const response = await apiClient.put(`/api/productos/${id}`, product);
    return response.data;
  },

  // Eliminar producto
  deleteProduct: async (id) => {
    const response = await apiClient.delete(`/api/productos/${id}`);
    return response.data;
  },

  // Obtener variantes de un producto
  getVariants: async (productId) => {
    const response = await apiClient.get(`/api/productos/${productId}/variantes`);
    return response.data;
  },

  // Añadir variante a un producto
  addVariant: async (productId, variantData) => {
    const response = await apiClient.post(`/api/productos/${productId}/variantes`, variantData);
    return response.data;
  },

  // Subir imagen de producto
  uploadImage: async (productId, file, principal = false) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('principal', principal);
    
    const response = await apiClient.post(`/api/productos/${productId}/imagenes`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};
