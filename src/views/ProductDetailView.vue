<template>
  <div class="product-detail" v-if="product">
    <div class="container">
      <!-- GALERÍA DE IMÁGENES -->
      <div class="gallery">
        <div class="main-image">
           <img :src="getImageUrl(product.imagenes[selectedImageIndex]?.imagenURL)" alt="Producto">
        </div>
        <div class="thumbnails">
          <div 
            v-for="(img, index) in product.imagenes" 
            :key="index"
            class="thumb"
            :class="{ active: selectedImageIndex === index }"
            @click="selectedImageIndex = index"
          >
            <img :src="getImageUrl(img.imagenURL)" alt="Miniatura">
          </div>
        </div>
      </div>

      <!-- INFORMACIÓN DEL PRODUCTO -->
      <div class="info-panel">
        <p class="brand">{{ product.marca }}</p>
        <h1 class="title">{{ product.nombre }}</h1>
        <p class="price">${{ product.precio }}</p>
        
        <div class="divider"></div>

        <!-- SELECTOR DE TALLAS -->
        <div class="selector">
          <h3>Talla</h3>
          <div class="options">
            <button 
              v-for="talla in availableSizes" 
              :key="talla"
              class="option-btn"
              :class="{ active: selectedSize === talla }"
              @click="selectSize(talla)"
            >
              {{ talla }}
            </button>
          </div>
        </div>

        <!-- SELECTOR DE COLORES -->
        <div class="selector">
          <h3>Color</h3>
          <div class="options">
            <button 
              v-for="color in availableColors" 
              :key="color"
              class="option-btn color-btn"
              :class="{ active: selectedColor === color }"
              @click="selectColor(color)"
            >
              {{ color }}
            </button>
          </div>
        </div>

        <!-- CANTIDAD -->
        <div class="selector">
          <h3>Cantidad</h3>
          <select v-model="quantity" class="qty-select">
            <option v-for="n in 10" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>

        <div class="actions-row">
          <button 
            @click="handleAddToCart" 
            class="add-to-cart"
            :disabled="!isSelectionComplete || adding"
          >
            {{ adding ? 'AGREGANDO...' : 'AÑADIR AL CARRITO' }}
          </button>

          <button 
            v-if="authStore.isAuthenticated"
            @click="toggleWishlist" 
            class="wishlist-btn"
            :class="{ active: isInWishlist }"
          >
            {{ isInWishlist ? '❤️' : '♡' }}
          </button>
        </div>

        <div class="description">
          <h3>Descripción</h3>
          <p>{{ product.descripcion }}</p>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="loading">Cargando producto...</div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { productService } from '../api/productService'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { wishlistService } from '../api/wishlistService'
import { BASE_URL } from '../api/client'

const route = useRoute()
const cartStore = useCartStore()
const authStore = useAuthStore()
const product = ref(null)
const selectedImageIndex = ref(0)
const selectedSize = ref(null)
const selectedColor = ref(null)
const quantity = ref(1)
const adding = ref(false)
const isInWishlist = ref(false)

const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/')) return `${BASE_URL}${url}`;
  return `${BASE_URL}/uploads/${url}`;
}

const fetchProduct = async () => {
  try {
    const data = await productService.getProduct(route.params.id)
    product.value = data
  } catch (error) {
    console.error('Error fetching product:', error)
  }
}

// Lógica de variantes
const availableSizes = computed(() => {
  if (!product.value) return []
  const sizes = product.value.variantes.map(v => v.talla.nombre)
  return [...new Set(sizes)]
})

const availableColors = computed(() => {
  if (!product.value || !selectedSize.value) {
     // Si no hay talla seleccionada, mostrar todos los colores disponibles en general
     const colors = product.value?.variantes.map(v => v.color.nombre) || []
     return [...new Set(colors)]
  }
  // Filtrar colores disponibles para la talla seleccionada
  const filtered = product.value.variantes
    .filter(v => v.talla.nombre === selectedSize.value)
    .map(v => v.color.nombre)
  return [...new Set(filtered)]
})

const isSelectionComplete = computed(() => {
  return selectedSize.value && selectedColor.value
})

const selectSize = (size) => {
  selectedSize.value = size
  // Reset color if it's not available in new size
  if (selectedColor.value && !availableColors.value.includes(selectedColor.value)) {
    selectedColor.value = null
  }
}

const selectColor = (color) => {
  selectedColor.value = color
}

const handleAddToCart = async () => {
    if (!isSelectionComplete.value) return
    
    adding.value = true
    const variant = product.value.variantes.find(v => 
        v.talla.nombre === selectedSize.value && 
        v.color.nombre === selectedColor.value
    )
    
    if (variant) {
        const result = await cartStore.addItem(variant.varianteProdId, quantity.value)
        if (result.success) {
            alert('¡Producto añadido al carrito!')
        } else if (result.error === 'auth') {
            alert('Por favor, inicia sesión para añadir al carrito')
        } else {
            alert('Hubo un error en el servidor al añadir al carrito. Revisa la terminal para más detalles.')
        }
    }
    adding.value = false
}

const checkWishlist = async () => {
    if (!authStore.isAuthenticated) return
    try {
        const ids = await wishlistService.getIds()
        isInWishlist.value = ids.includes(product.value.productoId)
    } catch (error) {
        console.error('Error checking wishlist:', error)
    }
}

const toggleWishlist = async () => {
    try {
        await wishlistService.toggle(product.value.productoId)
        isInWishlist.value = !isInWishlist.value
    } catch (error) {
        console.error('Error toggling wishlist:', error)
    }
}

onMounted(async () => {
    await fetchProduct()
    await checkWishlist()
})
</script>

<style scoped>
.product-detail {
  padding: 80px 40px;
  background: #fff;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
}

/* GALERÍA */
.main-image {
  aspect-ratio: 3/4;
  background: #f9f9f9;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 20px;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnails {
  display: flex;
  gap: 15px;
  overflow-x: auto;
}

.thumb {
  width: 80px;
  height: 100px;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.thumb.active {
  border-color: #000;
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* INFO PANEL */
.info-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.brand {
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: #666;
}

.title {
  font-size: 36px;
  font-weight: 800;
  margin: 0;
}

.price {
  font-size: 24px;
  font-weight: 300;
}

.divider {
  height: 1px;
  background: #eee;
  margin: 10px 0;
}

.selector h3 {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 12px;
  text-transform: uppercase;
}

.options {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.option-btn {
  padding: 10px 20px;
  border: 1px solid #ddd;
  background: #fff;
  cursor: pointer;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.option-btn:hover {
  border-color: #000;
}

.option-btn.active {
  background: #000;
  color: #fff;
  border-color: #000;
}

.qty-select {
  padding: 10px;
  width: 100px;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.actions-row {
  display: flex;
  gap: 15px;
  margin-top: 20px;
}

.add-to-cart {
  flex: 1;
  padding: 20px;
  background: #000;
  color: #fff;
  border: none;
  font-weight: bold;
  letter-spacing: 2px;
  cursor: pointer;
  transition: opacity 0.3s ease;
}

.wishlist-btn {
  width: 60px;
  height: 60px;
  background: #fff;
  border: 1px solid #ddd;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  border-radius: 4px;
}

.wishlist-btn:hover { border-color: #000; }
.wishlist-btn.active { color: #f44336; border-color: #f44336; background: #fff5f5; }

.add-to-cart:hover {
  opacity: 0.9;
}

.add-to-cart:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.description {
  margin-top: 40px;
}

.description h3 {
  font-size: 16px;
  margin-bottom: 15px;
}

.description p {
  color: #444;
  line-height: 1.6;
}

.loading {
  text-align: center;
  padding: 100px;
  font-size: 20px;
}

@media (max-width: 768px) {
  .container {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  .product-detail { padding: 40px 20px; }
  .title { font-size: 28px; }
}
</style>
