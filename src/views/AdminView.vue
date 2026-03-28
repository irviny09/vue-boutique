<template>
  <div class="admin-wrapper" :class="{ 'dark': themeStore.isDark }">
    <!-- SIDEBAR -->
    <div class="sidebar">
      <h2>PERRONSOTA</h2>
      <ul>
        <li :class="{ active: currentSection === 'dashboard' }" @click="currentSection = 'dashboard'">Dashboard</li>
        <li :class="{ active: currentSection === 'productos' }" @click="currentSection = 'productos'">Inventario</li>
        <li :class="{ active: currentSection === 'usuarios' }" @click="currentSection = 'usuarios'">Usuarios</li>
        <li :class="{ active: currentSection === 'pedidos' }" @click="currentSection = 'pedidos'">Pedidos</li>
      </ul>
    </div>

    <!-- MAIN CONTENT -->
    <div class="main-content">
      <!-- DASHBOARD -->
      <section v-if="currentSection === 'dashboard'" class="section">
        <h1>Dashboard</h1>
        <div class="stats-grid">
          <div class="stat-card">
            <h3>Total Ventas</h3>
            <p>${{ totalVentasAcumuladas }}</p>
          </div>
          <div class="stat-card">
            <h3>Total Pedidos</h3>
            <p>{{ pedidos.length }}</p>
          </div>
          <div class="stat-card">
            <h3>Usuarios Registrados</h3>
            <p>{{ allUsers.length }}</p>
          </div>
        </div>
      </section>

      <!-- INVENTARIO -->
      <section v-if="currentSection === 'productos'" class="section">
        <h1>Inventario</h1>
        
        <!-- PASO 1: DATOS GENERALES -->
        <div v-if="currentStep === 1" class="form-agregar step-1">
          <div class="form-title">Paso 1: Información General del Producto</div>
          <input type="text" v-model="newProduct.nombre" placeholder="Nombre del Producto">
          <input type="text" v-model="newProduct.descripcion" placeholder="Descripción">
          <input type="number" v-model="newProduct.precio" placeholder="Precio Base">
          
          <select v-model="newProduct.departamentoId">
            <option value="">Seleccionar Departamento</option>
            <option v-for="d in departamentos" :key="d.departamentoId" :value="d.departamentoId">
              {{ d.nombre }}
            </option>
          </select>

          <select v-model="newProduct.marcaId">
            <option value="">Seleccionar Marca</option>
            <option v-for="m in marcas" :key="m.marcaId" :value="m.marcaId">
              {{ m.nombre }}
            </option>
          </select>

          <select v-model="newProduct.tipoId">
            <option value="">Seleccionar Tipo</option>
            <option v-for="t in tipos" :key="t.tipoId" :value="t.tipoId">
              {{ t.nombre }}
            </option>
          </select>

          <button @click="saveProduct" class="btn-primary">
            {{ editingId ? 'Actualizar y Continuar' : 'Guardar y Añadir Variantes' }}
          </button>
        </div>

        <!-- PASO 2: VARIANTES (TALLA, COLOR, STOCK) -->
        <div v-if="currentStep === 2" class="form-agregar step-2">
          <div class="form-title">Paso 2: Configurar Variantes para "{{ newProduct.nombre }}"</div>
          
          <div class="variant-inputs">
            <select v-model="newVariant.tallaId">
              <option value="">Talla</option>
              <option v-for="t in tallas" :key="t.tallaId" :value="t.tallaId">{{ t.nombre }}</option>
            </select>

            <select v-model="newVariant.colorId">
              <option value="">Color</option>
              <option v-for="c in colores" :key="c.colorId" :value="c.colorId">{{ c.nombre }}</option>
            </select>

            <input type="number" v-model="newVariant.stock" placeholder="Stock">
            
            <button @click="saveVariant" class="btn-add-variant">Añadir Variante</button>
          </div>

          <div class="variantes-lista" v-if="variantes.length > 0">
            <h3>Variantes Registradas</h3>
            <div class="tabla-mini">
              <div class="fila mini encabezado">
                <span>SKU</span>
                <span>Talla</span>
                <span>Color</span>
                <span>Stock</span>
              </div>
              <div v-for="v in variantes" :key="v.varianteProdId" class="fila mini">
                <span class="sku">{{ v.sku }}</span>
                <span>{{ v.talla.nombre }}</span>
                <span>{{ v.color.nombre }}</span>
                <span>{{ v.stock }} unidades</span>
              </div>
            </div>
          </div>

          <button @click="currentStep = 3" class="btn-next">Siguiente: Subir Imágenes</button>
          <button @click="resetFlow" class="btn-finish">Finalizar</button>
        </div>

        <!-- PASO 3: IMÁGENES -->
        <div v-if="currentStep === 3" class="form-agregar step-3">
          <div class="form-title">Paso 3: Imágenes de "{{ newProduct.nombre }}"</div>
          
          <div class="upload-section">
            <div class="preview-box" v-if="imagePreview">
              <img :src="imagePreview" alt="Vista previa">
            </div>
            <div class="upload-controls">
              <input type="file" @change="handleFileChange" accept="image/*">
              <button @click="uploadProductImage" class="btn-upload" :disabled="!selectedFile">Subir Imagen</button>
            </div>
          </div>

          <div class="current-images" v-if="currentProductImages.length > 0">
            <h3>Imágenes del Producto</h3>
            <div class="image-grid">
               <div v-for="img in currentProductImages" :key="img.imagenId" class="img-card">
                  <img :src="img.imagenURL" alt="Producto">
               </div>
            </div>
          </div>

          <button @click="resetFlow" class="btn-finish">Finalizar Todo</button>
          <button @click="currentStep = 2" class="btn-back">Volver a Variantes</button>
        </div>

        <div class="tabla">
          <div class="fila encabezado grid-productos">
            <span>ID</span>
            <span>Nombre</span>
            <span>Precio</span>
            <span>Tipo</span>
            <span>Marca</span>
            <span>Acciones</span>
          </div>
          <div v-for="p in productos" :key="p.productoId" class="fila grid-productos">
            <span>{{ p.productoId }}</span>
            <span>{{ p.nombre }}</span>
            <span>${{ p.precio }}</span>
            <span>{{ p.tipo }}</span>
            <span>{{ p.marca }}</span>
            <span class="acciones">
              <button @click="editProduct(p)">Editar</button>
              <button @click="deleteProduct(p.productoId)" class="btn-delete">Eliminar</button>
            </span>
          </div>
        </div>
      </section>

      <!-- USUARIOS -->
      <section v-if="currentSection === 'usuarios'" class="section">
        <h1>Usuarios Registrados</h1>
        <div class="tabla">
           <div class="fila encabezado grid-usuarios">
              <span>Nombre</span>
              <span>Correo electrónico</span>
              <span>Rol</span>
              <span>Teléfono</span>
           </div>
           <div v-for="u in allUsers" :key="u.usuarioId" class="fila grid-usuarios">
              <span class="nombre-destacado">{{ u.nombre }} {{ u.apellidoPaterno }}</span>
              <span>{{ u.email }}</span>
              <span class="roles-wrapper">
                  <span class="role-chip" :class="u.role?.toLowerCase()">{{ u.role }}</span>
              </span>
              <span>{{ u.telefono || 'Sin teléfono' }}</span>
           </div>
        </div>
      </section>

      <!-- PEDIDOS -->
      <section v-if="currentSection === 'pedidos'" class="section">
        <h1>Pedidos (Ventas)</h1>
        <div v-if="pedidos.length === 0">No hay pedidos registrados.</div>
        <div v-else class="tabla">
           <div class="fila encabezado grid-pedidos">
              <span>Folio</span>
              <span>Cliente</span>
              <span>Fecha</span>
              <span>Total</span>
              <span>Estado</span>
              <span>Acciones</span>
           </div>
           <div v-for="ped in pedidos" :key="ped.ventaId" class="fila grid-pedidos">
              <span>#{{ ped.ventaId }}</span>
              <span class="cliente-nombre">{{ ped.nombreCliente || 'Cliente Genérico' }}</span>
              <span>{{ new Date(ped.fechaVenta).toLocaleDateString() }}</span>
              <span class="monto">${{ ped.total }}</span>
              <span class="status-cell">
                  <select 
                    v-model="ped.estado" 
                    @change="handleStatusUpdate(ped)"
                    class="status-select"
                    :class="ped.estado?.toLowerCase()"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Preparando">Preparando</option>
                    <option value="Enviado">Enviado</option>
                    <option value="Entregado">Entregado</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
               </span>
              <span class="acciones">
                 <button @click="viewOrderDetails(ped)">Detalle</button>
              </span>
           </div>
        </div>
      </section>
    </div>

    <!-- MODAL DE DETALLE DE PEDIDO -->
    <div v-if="selectedOrder" class="modal-overlay" @click.self="closeOrderDetails">
       <div class="modal-content order-modal">
          <h2>Detalle del Pedido #{{ selectedOrder.ventaId }}</h2>
          <div class="order-meta">
             <p><strong>Cliente:</strong> {{ selectedOrder.nombreCliente }}</p>
             <p><strong>Fecha:</strong> {{ new Date(selectedOrder.fechaVenta).toLocaleString() }}</p>
          </div>

          <table class="detail-table">
             <thead>
                <tr>
                   <th>Producto</th>
                   <th>Talla</th>
                   <th>Color</th>
                   <th>Cant.</th>
                   <th>Subtotal</th>
                </tr>
             </thead>
             <tbody>
                <tr v-for="(det, idx) in selectedOrder.detalles" :key="idx">
                   <td>{{ det.nombreProducto }}</td>
                   <td>{{ det.talla }}</td>
                   <td>{{ det.color }}</td>
                   <td>{{ det.cantidad }}</td>
                   <td>${{ det.subtotal }}</td>
                </tr>
             </tbody>
          </table>

          <div class="order-total">
             Total: ${{ selectedOrder.total }}
          </div>

          <button class="btn-close-modal" @click="closeOrderDetails">Cerrar</button>
       </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useThemeStore } from '../stores/theme'
import { productService } from '../api/productService'
import { ventaService } from '../api/ventaService'
import { userService } from '../api/userService'

const themeStore = useThemeStore()
const currentSection = ref('dashboard')
const productos = ref([])
const pedidos = ref([])
const allUsers = ref([])
const selectedOrder = ref(null)
const departamentos = ref([])
const marcas = ref([])
const tipos = ref([])
const colores = ref([])
const tallas = ref([])
const variantes = ref([])
const currentProductImages = ref([])
const selectedFile = ref(null)
const imagePreview = ref(null)
const editingId = ref(null)
const currentStep = ref(1)

const newProduct = ref({
    nombre: '',
    descripcion: '',
    precio: '',
    departamentoId: '',
    marcaId: '',
    tipoId: ''
})

const newVariant = ref({
    tallaId: '',
    colorId: '',
    stock: ''
})

onMounted(async () => {
    fetchProducts()
    loadCatalogos()
    fetchOrders()
    fetchUsers()
})

const fetchOrders = async () => {
    try {
        pedidos.value = await ventaService.getAllOrders()
    } catch (error) {
        console.error('Error fetching orders:', error)
    }
}

const handleStatusUpdate = async (order) => {
    try {
        await ventaService.updateStatus(order.ventaId, order.estado)
        alert(`Pedido #${order.ventaId} actualizado a ${order.estado}`)
    } catch (error) {
        console.error('Error updating order status:', error)
        alert('Error al actualizar el estado')
    }
}

const fetchUsers = async () => {
    try {
        allUsers.value = await userService.getAllUsers()
    } catch (error) {
        console.error('Error fetching users:', error)
    }
}

const viewOrderDetails = (order) => {
    selectedOrder.value = order
}

const totalVentasAcumuladas = computed(() => {
    return pedidos.value.reduce((acc, p) => acc + p.total, 0).toFixed(2)
})

const closeOrderDetails = () => {
    selectedOrder.value = null
}

const loadCatalogos = async () => {
    try {
        departamentos.value = await productService.getDepartments()
        marcas.value = await productService.getBrands()
        tipos.value = await productService.getTypes()
        colores.value = await productService.getColors()
        tallas.value = await productService.getSizes()
    } catch (error) {
        console.error('Error loading catalogs:', error)
    }
}

const fetchProducts = async () => {
    try {
        productos.value = await productService.getProducts()
    } catch (error) {
        console.error('Error fetching products:', error)
    }
}

const saveProduct = async () => {
    if (!newProduct.value.nombre || !newProduct.value.precio) return

    try {
        const payload = {
            ...newProduct.value,
            departamento: { departamentoId: newProduct.value.departamentoId },
            marca: { marcaId: newProduct.value.marcaId },
            tipo: { tipoId: newProduct.value.tipoId },
            precio: parseFloat(newProduct.value.precio)
        }

        let savedProduct;
        if (editingId.value) {
            savedProduct = await productService.updateProduct(editingId.value, payload)
        } else {
            savedProduct = await productService.createProduct(payload)
        }
        
        editingId.value = savedProduct.productoId
        currentStep.value = 2 // Pasar a variantes
        await fetchProducts()
    } catch (error) {
        console.error('Error saving product:', error)
    }
}

const saveVariant = async () => {
    if (!newVariant.value.tallaId || !newVariant.value.colorId) return
    
    try {
        const payload = {
            talla: { tallaId: newVariant.value.tallaId },
            color: { colorId: newVariant.value.colorId },
            stock: parseInt(newVariant.value.stock) || 0
        }
        await productService.addVariant(editingId.value, payload)
        await fetchVariants(editingId.value)
        
        // Reset variant form
        newVariant.value = { tallaId: '', colorId: '', stock: '' }
    } catch (error) {
        console.error('Error saving variant:', error)
    }
}

const fetchVariants = async (productId) => {
    try {
        variantes.value = await productService.getVariants(productId)
    } catch (error) {
        console.error('Error fetching variants:', error)
    }
}

const resetFlow = () => {
    currentStep.value = 1
    editingId.value = null
    variantes.value = []
    currentProductImages.value = []
    selectedFile.value = null
    imagePreview.value = null
    newProduct.value = {
        nombre: '', descripcion: '', precio: '', 
        departamentoId: '', marcaId: '', tipoId: ''
    }
}

const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    selectedFile.value = file
    imagePreview.value = URL.createObjectURL(file)
}

const uploadProductImage = async () => {
    if (!selectedFile.value || !editingId.value) return
    
    try {
        await productService.uploadImage(editingId.value, selectedFile.value, true)
        // Refresh images list (could add a fetchImages method later)
        alert('Imagen subida con éxito')
        imagePreview.value = null
        selectedFile.value = null
        // Opcionalmente recargar los datos del producto para ver las imagenes
    } catch (error) {
        console.error('Error uploading image:', error)
    }
}

const editProduct = async (p) => {
    newProduct.value = { 
        nombre: p.nombre,
        descripcion: p.descripcion,
        precio: p.precio,
        tipoId: p.tipoId, // Ajustar segun DTO
        marcaId: p.marcaId
    }
    editingId.value = p.productoId
    await fetchVariants(p.productoId)
    currentStep.value = 2
}

const deleteProduct = async (id) => {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) return
    try {
        await productService.deleteProduct(id)
        await fetchProducts()
    } catch (error) {
        console.error('Error deleting product:', error)
    }
}
</script>

<style scoped>
.admin-wrapper {
    display: flex;
    min-height: 100vh;
    background: #f5f5f5;
    color: #000;
}

.dark.admin-wrapper {
    background: #111;
    color: #fff;
}

.sidebar {
    width: 240px;
    background: #000;
    color: #fff;
    padding: 30px 20px;
}

.sidebar h2 {
    font-size: 20px;
    margin-bottom: 40px;
    letter-spacing: 2px;
}

.sidebar ul {
    list-style: none;
}

.sidebar li {
    padding: 12px 15px;
    margin-bottom: 10px;
    cursor: pointer;
    border-radius: 8px;
    transition: 0.3s;
}

.sidebar li:hover, .sidebar li.active {
    background: #222;
}

.main-content {
    flex: 1;
    padding: 40px;
}

h1 {
    margin-bottom: 30px;
    font-size: 28px;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
}

.stat-card {
    background: #fff;
    padding: 25px;
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}

.dark .stat-card {
    background: #1a1a1a;
}

.stat-card h3 {
    font-size: 14px;
    opacity: 0.6;
    margin-bottom: 10px;
}

.stat-card p {
    font-size: 24px;
    font-weight: bold;
}

.form-agregar {
    background: #fff;
    padding: 30px;
    border-radius: 12px;
    margin-bottom: 30px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}

.form-title {
    grid-column: span 4;
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 10px;
    color: #444;
}

.dark .form-title { color: #ccc; }

.step-1 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
}

.variant-inputs {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 200px;
    gap: 15px;
    margin-bottom: 25px;
}

.btn-primary, .btn-finish, .btn-next {
    grid-column: span 4;
    padding: 15px;
    background: #000;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-weight: bold;
    cursor: pointer;
}

.btn-finish {
    background: #4CAF50;
    margin-top: 20px;
}

.btn-next {
    background: #2196F3;
    margin-top: 10px;
}

.btn-back {
    grid-column: span 4;
    background: transparent;
    border: 1px solid #ddd;
    padding: 10px;
    margin-top: 10px;
    cursor: pointer;
    border-radius: 8px;
}

.upload-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    padding: 20px;
    border: 2px dashed #ddd;
    border-radius: 12px;
}

.preview-box img {
    max-width: 200px;
    height: auto;
    border-radius: 8px;
    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}

.btn-upload {
    padding: 10px 20px;
    background: #000;
    color: #fff;
    border: none;
    border-radius: 6px;
    font-weight: bold;
}

.btn-upload:disabled { opacity: 0.5; }

.image-grid {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 20px;
}

.img-card img {
    width: 100px;
    height: 100px;
    object-fit: cover;
    border-radius: 8px;
}

.btn-add-variant {
    background: #2196F3;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
}

.tabla-mini {
    background: #f9f9f9;
    padding: 15px;
    border-radius: 8px;
}

.dark .tabla-mini { background: #222; }

.fila.mini {
    grid-template-columns: 2fr 1fr 1fr 1fr;
    font-size: 13px;
    padding: 10px;
    border-bottom: 1px solid #eee;
}

.dark .fila.mini { border-bottom-color: #333; }

.sku { font-family: monospace; font-weight: bold; }

.dark .form-agregar {
    background: #1a1a1a;
}

.form-agregar input {
    padding: 12px;
    border-radius: 6px;
    border: 1px solid #ddd;
    background: transparent;
    color: inherit;
}

.form-agregar button {
    grid-column: span 4;
    padding: 14px;
    background: #000;
    color: #fff;
    border: none;
    border-radius: 6px;
    font-weight: bold;
    cursor: pointer;
}

.dark .form-agregar button {
    background: #fff;
    color: #000;
}

.tabla {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.fila {
    display: grid;
    align-items: center;
    padding: 15px;
    background: #fff;
    border-radius: 10px;
    gap: 10px;
}

.grid-productos {
    grid-template-columns: 60px 2fr 100px 1fr 1fr 180px;
}

.grid-usuarios {
    grid-template-columns: 1.5fr 2fr 1fr 1fr;
}

.grid-pedidos {
    grid-template-columns: 80px 2fr 1.2fr 100px 1.2fr 100px;
}

.dark .fila {
    background: #1a1a1a;
}

.encabezado {
    font-weight: bold;
    background: transparent;
    opacity: 0.6;
}

.acciones button {
    margin-right: 10px;
    padding: 5px 10px;
    font-size: 12px;
    border-radius: 4px;
}

.btn-delete {
    background: #ff3b3b;
    color: white;
}

.cliente-nombre { font-weight: bold; color: #2196F3; }
.monto { font-weight: 800; font-family: monospace; font-size: 16px; }
.status-select { 
    padding: 6px 12px; 
    border-radius: 20px; 
    font-size: 12px; 
    font-weight: bold;
    text-align: center;
    border: 1px solid #ddd;
    outline: none;
    cursor: pointer;
    width: 100%;
    appearance: none;
}

.status-select.pendiente { background: #fff5e6; color: #ff9800; border-color: #ffe0b2; }
.status-select.preparando { background: #f3e5f5; color: #9c27b0; border-color: #e1bee7; }
.status-select.enviado { background: #e3f2fd; color: #2196f3; border-color: #bbdefb; }
.status-select.entregado { background: #e8f5e9; color: #4caf50; border-color: #c8e6c9; }
.status-select.cancelado { background: #ffebee; color: #f44336; border-color: #ffcdd2; }

.dark .status-select { border-color: #444; }

.nombre-destacado { font-weight: bold; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.roles-wrapper { display: flex; align-items: center; }
.role-chip { 
    font-size: 11px; 
    padding: 6px 12px; 
    border-radius: 20px; 
    text-transform: uppercase;
    display: inline-block;
    letter-spacing: 1px;
}
.role-chip.administrador { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
.role-chip.usuario { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
.role-chip.cliente { background: #f3f4f6; color: #374151; border: 1px solid #e5e7eb; }

/* MODAL ORDER DETAIL */
.modal-overlay {
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.7);
    display: flex; align-items: center; justify-content: center;
    z-index: 2000;
}
.order-modal {
    background: #fff; padding: 30px; border-radius: 12px;
    width: 90%; max-width: 800px;
}
.dark .order-modal { background: #1a1a1a; }

.order-meta { margin: 20px 0; display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #eee; padding-bottom: 15px; }

.detail-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
.detail-table th { text-align: left; padding: 12px; border-bottom: 2px solid #ddd; }
.detail-table td { padding: 12px; border-bottom: 1px solid #eee; }

.order-total { text-align: right; margin-top: 20px; font-size: 20px; font-weight: bold; }

.btn-close-modal { margin-top: 20px; padding: 10px 20px; background: #000; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
.dark .btn-close-modal { background: #fff; color: #000; }
</style>
