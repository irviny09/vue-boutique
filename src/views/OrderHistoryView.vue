<template>
  <div class="orders-page">
    <div class="container">
      <h1>Mis Pedidos</h1>
      <p class="subtitle">Gestiona tus compras y descarga tus comprobantes.</p>

      <div v-if="loading" class="loading">Cargando tus pedidos...</div>
      
      <div v-else-if="orders.length === 0" class="no-orders">
        <p>Aún no has realizado ninguna compra.</p>
        <router-link to="/" class="btn-shop">IR A LA TIENDA</router-link>
      </div>

      <div v-else class="orders-list">
        <div v-for="order in orders" :key="order.ventaId" class="order-card">
          <div class="order-header">
            <div>
              <span class="order-id">Pedido #{{ order.ventaId }}</span>
              <span class="order-date">{{ new Date(order.fechaVenta).toLocaleDateString() }}</span>
            </div>
            <div class="order-status" :class="order.estado?.toLowerCase()">
              {{ order.estado }}
            </div>
          </div>

          <div class="order-body">
            <div class="order-summary">
              <p><strong>Total:</strong> ${{ order.total }}</p>
              <p><strong>Artículos:</strong> {{ order.detalles.length }}</p>
            </div>
            <div class="order-actions">
              <button @click="downloadReceipt(order)" class="btn-action secondary">
                DESCARGAR RECIBO PDF
              </button>
            </div>
          </div>

          <!-- DETALLES DESPLEGABLES (Opcional) -->
          <details class="order-details-expander">
            <summary>Ver detalle de productos</summary>
            <div class="details-grid">
               <div v-for="(det, idx) in order.detalles" :key="idx" class="detail-item">
                  <span>{{ det.nombreProducto }} ({{ det.talla }}, {{ det.color }}) x{{ det.cantidad }}</span>
                  <span>${{ det.subtotal }}</span>
               </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ventaService } from '../api/ventaService'
import { generateReceiptPDF } from '../utils/pdfGenerator'

const orders = ref([])
const loading = ref(true)

const fetchOrders = async () => {
    try {
        orders.value = await ventaService.getHistory()
    } catch (error) {
        console.error('Error fetching order history:', error)
    } finally {
        loading.value = false
    }
}

const downloadReceipt = (order) => {
    generateReceiptPDF(order)
}

onMounted(fetchOrders)
</script>

<style scoped>
.orders-page {
  padding: 80px 20px;
  min-height: 80vh;
}

.container {
  max-width: 900px;
  margin: 0 auto;
}

h1 { font-size: 32px; margin-bottom: 10px; }
.subtitle { color: #666; margin-bottom: 40px; }

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  border: 1px solid #eee;
}

.dark .order-card { background: #1a1a1a; border-color: #333; }

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
  padding-bottom: 15px;
  margin-bottom: 15px;
}

.dark .order-header { border-bottom-color: #333; }

.order-id { font-weight: bold; font-size: 18px; margin-right: 15px; }
.order-date { color: #888; font-size: 14px; }

.order-status {
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  text-transform: uppercase;
  background: #f0f0f0;
  color: #666;
}

/* Status colors */
.order-status.pendiente { background: #fff5e6; color: #ff9800; }
.order-status.enviado { background: #e3f2fd; color: #2196f3; }
.order-status.entregado { background: #e8f5e9; color: #4caf50; }
.order-status.cancelado { background: #ffebee; color: #f44336; }

.order-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.btn-action {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  transition: opacity 0.3s;
}

.btn-action.secondary {
  background: #000;
  color: #fff;
}

.dark .btn-action.secondary { background: #fff; color: #000; }

.order-details-expander {
  font-size: 14px;
  color: #888;
}

.order-details-expander summary { cursor: pointer; margin-bottom: 10px; }

.details-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
}

.dark .details-grid { background: #222; }

.detail-item {
  display: flex;
  justify-content: space-between;
  color: #444;
}

.dark .detail-item { color: #ccc; }

.no-orders { text-align: center; padding: 60px; }
.btn-shop { 
  display: inline-block; margin-top: 20px; padding: 15px 30px; 
  background: #000; color: #fff; text-decoration: none; border-radius: 4px;
}
</style>
