<template>
  <div class="wishlist-page">
    <div class="container">
      <div class="header">
        <h1>Mis Favoritos</h1>
        <p>Los productos que más te gustan, guardados en un solo lugar.</p>
      </div>

      <div v-if="loading" class="loading">Cargando tus favoritos...</div>
      
      <div v-else-if="favoriteProducts.length === 0" class="empty-state">
        <div class="icon">❤️</div>
        <h2>Aún no tienes favoritos</h2>
        <p>Explora nuestra colección y guarda lo que más te guste para comprarlo después.</p>
        <router-link to="/" class="btn-shop">EXPLORAR COLECCIÓN</router-link>
      </div>

      <div v-else class="product-grid">
        <div v-for="product in favoriteProducts" :key="product.productoId" class="product-card">
          <div class="image-wrapper" @click="goToDetail(product.productoId)">
            <img :src="getImageUrl(product.imagenes[0]?.imagenURL)" alt="Producto">
            <button class="remove-btn" @click.stop="toggleFavorite(product.productoId)">
              ✕
            </button>
          </div>
          <div class="product-info">
            <h3 @click="goToDetail(product.productoId)">{{ product.nombre }}</h3>
            <p class="brand">{{ product.marca }}</p>
            <p class="price">${{ product.precio }}</p>
            <button @click="goToDetail(product.productoId)" class="btn-view">VER DETALLES</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { wishlistService } from '../api/wishlistService'
import { productService } from '../api/productService'
import { BASE_URL } from '../api/client'

const router = useRouter()
const favoriteProducts = ref([])
const loading = ref(true)

const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/')) return `${BASE_URL}${url}`;
  return `${BASE_URL}/uploads/${url}`;
}

const fetchWishlist = async () => {
    try {
        const ids = await wishlistService.getIds()
        if (ids.length > 0) {
            // Fetch product details for each ID
            const productsPromise = ids.map(id => productService.getProduct(id))
            favoriteProducts.value = await Promise.all(productsPromise)
        }
    } catch (error) {
        console.error('Error fetching favorites:', error)
    } finally {
        loading.value = false
    }
}

const toggleFavorite = async (id) => {
    try {
        await wishlistService.toggle(id)
        // Remove from local list
        favoriteProducts.value = favoriteProducts.value.filter(p => p.productoId !== id)
    } catch (error) {
        console.error('Error removing from wishlist:', error)
    }
}

const goToDetail = (id) => {
    router.push(`/product/${id}`)
}

onMounted(fetchWishlist)
</script>

<style scoped>
.wishlist-page {
  padding: 80px 20px;
  min-height: 80vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.header { margin-bottom: 50px; text-align: center; }
h1 { font-size: 36px; margin-bottom: 10px; font-weight: 900; }
.header p { color: #666; font-size: 16px; }

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 30px;
}

.product-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.3s ease;
  border: 1px solid #eee;
}

.dark .product-card { background: #1a1a1a; border-color: #333; }
.product-card:hover { transform: translateY(-5px); }

.image-wrapper {
  aspect-ratio: 3/4;
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 35px;
  height: 35px;
  background: rgba(255,255,255,0.9);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: all 0.3s;
}

.remove-btn:hover { background: #ff4757; color: #fff; }

.product-info { padding: 20px; }
.product-info h3 { margin-bottom: 5px; font-size: 18px; cursor: pointer; }
.brand { color: #888; font-size: 12px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px; }
.price { font-size: 20px; font-weight: bold; margin-bottom: 20px; }

.btn-view {
  width: 100%;
  padding: 12px;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
}

.dark .btn-view { background: #fff; color: #000; }

.empty-state { text-align: center; padding: 100px 20px; }
.empty-state .icon { font-size: 60px; margin-bottom: 20px; }
.empty-state h2 { margin-bottom: 15px; }
.empty-state p { color: #666; margin-bottom: 30px; max-width: 400px; margin-inline: auto; }

.btn-shop {
  padding: 15px 40px;
  background: #000;
  color: #fff;
  text-decoration: none;
  font-weight: bold;
  border-radius: 4px;
}
</style>
