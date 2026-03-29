<template>
  <div class="cart-page">
    <div class="container" v-if="cartStore.items.length > 0">
      <h1 class="page-title">Tu Carrito</h1>
      
      <div class="cart-grid">
        <!-- LISTA DE PRODUCTOS -->
        <div class="items-list">
          <div v-for="item in cartStore.items" :key="item.carritoId" class="cart-card">
            <div class="card-content">
              <img :src="getImageUrl(item.imagenUrl)" class="item-img" alt="Producto">
              
              <div class="item-details">
                <p class="item-brand">Boutique Premium</p>
                <h3 class="item-name">{{ item.nombreProducto }}</h3>
                <div class="item-specs">
                  <span>Talla: <strong>{{ item.talla }}</strong></span>
                  <span class="dot"></span>
                  <span>Color: <strong>{{ item.color }}</strong></span>
                </div>
                
                <div class="item-actions">
                  <div class="quantity-control">
                    <button @click="updateQty(item, -1)" :disabled="item.cantidad <= 1">-</button>
                    <span>{{ item.cantidad }}</span>
                    <button @click="updateQty(item, 1)" :disabled="item.cantidad >= 10">+</button>
                  </div>
                  <button @click="removeItem(item.carritoId)" class="remove-link">Eliminar</button>
                </div>
              </div>

              <div class="item-price">
                <p class="unit-price">${{ item.precio }}</p>
                <p class="subtotal">${{ item.subtotal }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- RESUMEN DE COMPRA -->
        <div class="summary-wrapper">
          <div class="summary-card">
            <h2>Resumen de pedido</h2>
            
            <div class="summary-row">
              <span>Subtotal</span>
              <span>${{ cartStore.totalAmount }}</span>
            </div>
            <div class="summary-row">
              <span>Envío</span>
              <span class="free">Gratis</span>
            </div>
            <div class="summary-row">
              <span>Impuestos (IVA 16%)</span>
              <span>Incluido</span>
            </div>
            
            <div class="divider"></div>
            
            <div class="summary-row total">
              <span>Total</span>
              <span>${{ cartStore.totalAmount }}</span>
            </div>

            <button class="checkout-btn" @click="handleCheckout">
              FINALIZAR COMPRA
            </button>

            <div class="secure-payment">
              <img src="https://img.icons8.com/material-rounded/24/000000/lock.png" alt="Lock">
              <span>Pago 100% seguro</span>
            </div>
          </div>
          
          <router-link to="/" class="continue-shopping">
            ← Continuar comprando
          </router-link>
        </div>
      </div>
    </div>

    <!-- CARRITO VACÍO -->
    <div v-else class="empty-cart">
      <div class="empty-content">
        <img src="https://img.icons8.com/ios/100/000000/shopping-cart.png" alt="Empty Cart">
        <h2>Tu carrito está vacío</h2>
        <p>Parece que aún no has añadido nada a tu carrito. ¡Explora nuestra colección!</p>
        <router-link to="/" class="shop-now">VER COLECCIÓN</router-link>
      </div>
    </div>

    <!-- MODAL DE ÉXITO -->
    <div v-if="showSuccessModal" class="modal-overlay">
      <div class="modal-content">
        <div class="success-icon">✓</div>
        <h2>¡GRACIAS POR TU COMPRA!</h2>
        <p>Tu pedido #{{ lastVenta?.ventaId }} se ha procesado con éxito.</p>
        
        <div class="modal-actions">
          <button @click="downloadPDF" class="btn-pdf">DESCARGAR RECIBO PDF</button>
          <button @click="closeModal" class="btn-close">CERRAR</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useCartStore } from '../stores/cart'
import { BASE_URL } from '../api/client'
import { ventaService } from '../api/ventaService'
import { generateReceiptPDF } from '../utils/pdfGenerator'

const cartStore = useCartStore()
const showSuccessModal = ref(false)
const lastVenta = ref(null)

const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/')) return `${BASE_URL}${url}`;
  return `${BASE_URL}/uploads/${url}`;
}

const updateQty = async (item, delta) => {
    const newQty = item.cantidad + delta
    if (newQty >= 1 && newQty <= 10) {
        await cartStore.updateQuantity(item.carritoId, newQty)
    }
}

const removeItem = async (id) => {
    if (confirm('¿Deseas eliminar este producto del carrito?')) {
        await cartStore.removeItem(id)
    }
}

const handleCheckout = async () => {
    try {
        const response = await ventaService.checkout('Tarjeta de Crédito')
        lastVenta.value = response
        showSuccessModal.value = true
        await cartStore.fetchCart()
    } catch (error) {
        console.error('Error al finalizar compra:', error)
        alert('Hubo un problema al procesar la compra.')
    }
}

const downloadPDF = () => {
    if (lastVenta.value) {
        generateReceiptPDF(lastVenta.value)
    }
}

const closeModal = () => {
    showSuccessModal.value = false
    lastVenta.value = null
}

onMounted(() => {
    cartStore.fetchCart()
})
</script>

<style scoped>
.cart-page {
  padding: 40px 20px;
  min-height: 100vh;
  background: #fcfcfc;
}

.dark .cart-page { background: #0d0d0d; }

.container { max-width: 1200px; margin: 0 auto; }

.page-title {
  font-size: 28px; font-weight: 800;
  margin-bottom: 30px; text-transform: uppercase;
}

/* ===== GRID DESKTOP ===== */
.cart-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 30px;
  align-items: start;
}

/* ===== ITEM CARDS ===== */
.items-list { display: flex; flex-direction: column; gap: 15px; }

.cart-card {
  background: #fff; border-radius: 12px;
  padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.04);
}

.dark .cart-card { background: #1a1a1a; }

.card-content { display: flex; gap: 16px; }

.item-img {
  width: 90px; height: 120px; object-fit: cover;
  border-radius: 8px; background: #f5f5f5; flex-shrink: 0;
}

.item-details {
  flex: 1; display: flex; flex-direction: column; min-width: 0;
}

.item-brand { font-size: 10px; text-transform: uppercase; color: #888; letter-spacing: 1.5px; margin-bottom: 4px; }

.item-name {
  font-size: 16px; font-weight: 700; margin-bottom: 8px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

.item-specs { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #666; flex-wrap: wrap; }

.dot { width: 3px; height: 3px; background: #ccc; border-radius: 50%; }

.item-actions { display: flex; align-items: center; gap: 15px; margin-top: auto; padding-top: 12px; }

/* ===== PRICE ===== */
.item-price { text-align: right; display: flex; flex-direction: column; justify-content: space-between; flex-shrink: 0; }
.unit-price { font-size: 12px; color: #888; }
.subtotal { font-size: 18px; font-weight: bold; }

/* ===== QUANTITY ===== */
.quantity-control { display: flex; align-items: center; background: #f0f0f0; border-radius: 20px; padding: 3px; }
.dark .quantity-control { background: #333; }
.quantity-control button {
  width: 28px; height: 28px; border: none; background: none;
  font-size: 16px; cursor: pointer; display: flex; align-items: center;
  justify-content: center; border-radius: 50%; transition: background 0.2s; color: inherit;
}
.quantity-control button:hover:not(:disabled) { background: #ddd; }
.quantity-control span { width: 36px; text-align: center; font-weight: bold; font-size: 14px; }
.remove-link { font-size: 12px; color: #ff4d4d; background: none; border: none; cursor: pointer; text-decoration: underline; }

/* ===== SUMMARY ===== */
.summary-card {
  background: #fff; border-radius: 12px; padding: 25px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05); position: sticky; top: 90px;
}
.dark .summary-card { background: #1a1a1a; }
.summary-card h2 { font-size: 20px; margin-bottom: 20px; }
.summary-row { display: flex; justify-content: space-between; margin-bottom: 12px; color: #555; font-size: 14px; }
.dark .summary-row { color: #aaa; }
.free { color: #27ae60; font-weight: bold; }
.divider { height: 1px; background: #eee; margin: 15px 0; }
.dark .divider { background: #333; }
.total { font-size: 20px; font-weight: 800; color: #000; margin-bottom: 25px; }
.dark .total { color: #fff; }

.checkout-btn {
  width: 100%; padding: 18px; background: #000; color: #fff;
  border: none; border-radius: 8px; font-weight: bold;
  letter-spacing: 1.5px; cursor: pointer; font-size: 14px;
  transition: transform 0.2s, opacity 0.2s;
}
.dark .checkout-btn { background: #fff; color: #000; }
.checkout-btn:hover { opacity: 0.85; transform: translateY(-2px); }

.secure-payment { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 15px; font-size: 11px; color: #aaa; }
.continue-shopping { display: block; text-align: center; margin-top: 15px; color: inherit; text-decoration: none; font-weight: 600; font-size: 13px; opacity: 0.7; }

/* ===== EMPTY CART ===== */
.empty-cart { display: flex; justify-content: center; align-items: center; padding: 80px 20px; }
.empty-content { text-align: center; max-width: 380px; }
.empty-content img { opacity: 0.2; margin-bottom: 20px; }
.empty-content h2 { font-size: 24px; margin-bottom: 12px; }
.empty-content p { color: #666; margin-bottom: 25px; line-height: 1.6; font-size: 14px; }
.shop-now { display: inline-block; padding: 14px 35px; background: #000; color: #fff; text-decoration: none; font-weight: bold; border-radius: 30px; }
.dark .shop-now { background: #fff; color: #000; }

/* ===== RESPONSIVE ===== */
@media (max-width: 900px) {
  .cart-grid { grid-template-columns: 1fr; }
  .summary-card { position: static; }
}

@media (max-width: 600px) {
  .cart-page { padding: 20px 12px; }
  .page-title { font-size: 22px; margin-bottom: 20px; }
  .cart-card { padding: 14px; }
  .card-content { gap: 12px; }
  .item-img { width: 70px; height: 95px; }
  .item-name { font-size: 14px; }
  .subtotal { font-size: 15px; }
  .summary-card { padding: 18px; }
}

/* ===== MODAL ===== */
.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.8); display: flex; align-items: center;
  justify-content: center; z-index: 1000; backdrop-filter: blur(5px); padding: 20px;
}
.modal-content { background: #fff; padding: 40px 30px; border-radius: 20px; text-align: center; width: 100%; max-width: 460px; }
.success-icon { width: 70px; height: 70px; background: #27ae60; color: #fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 36px; margin: 0 auto 20px; }
.modal-actions { display: flex; flex-direction: column; gap: 12px; margin-top: 25px; }
.btn-pdf { padding: 15px; background: #27ae60; color: #fff; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; }
.btn-close { padding: 15px; background: #f0f0f0; color: #000; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; }
</style>
