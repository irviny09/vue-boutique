<template>
  <div class="gender-page">
    <!-- ESPERANDO CARGA -->
    <div v-if="loading" class="loader">Cargando...</div>

    <template v-else>
      <!-- CARRUSEL -->
      <section class="carousel">
        <div class="slides">
          <div 
            v-for="(slide, index) in currentCarousel" 
            :key="index" 
            class="slide" 
            :class="{ active: currentSlide === index }"
          >
            <img :src="getImageUrl(slide.img)">
            <div class="overlay">
              <h1>{{ slide.title }}</h1>
              <button>VER MÁS</button>
            </div>
          </div>
        </div>
      </section>

      <!-- MAIN CONTENT WITH SIDEBAR -->
      <div class="content-wrapper">
        <!-- SIDEBAR FILTERS -->
        <aside class="filters-sidebar">
          <div class="filter-group">
            <h3>Buscador</h3>
            <input type="text" v-model="filters.q" placeholder="Buscar producto..." @keyup.enter="handleFilter">
          </div>

          <div class="filter-group">
            <h3>Precio</h3>
            <div class="price-range">
              <input type="number" v-model="filters.min" placeholder="Min">
              <span>-</span>
              <input type="number" v-model="filters.max" placeholder="Max">
            </div>
          </div>

          <div class="filter-group">
            <h3>Marca</h3>
            <select v-model="filters.brand">
              <option :value="null">Todas las marcas</option>
              <option v-for="m in brands" :key="m.marcaId" :value="m.marcaId">
                {{ m.nombre }}
              </option>
            </select>
          </div>

          <button @click="handleFilter" class="btn-filter">APLICAR FILTROS</button>
          <button @click="resetFilters" class="btn-reset">LIMPIAR</button>
        </aside>

        <!-- PRODUCT GRID -->
        <main class="products-main">
          <div v-if="products.length === 0" class="no-data">
            No se encontraron productos con estos criterios.
          </div>
          <section v-else class="categorias-grid">
            <router-link 
              v-for="prod in products" 
              :key="prod.productoId" 
              :to="`/product/${prod.productoId}`"
              class="cat-card"
            >
              <div class="img-container">
                <img :src="getImageUrl(prod.imagenes?.[0]?.imagenURL || prod.imagen)">
              </div>
              <div class="info">
                <p class="brand-tag">{{ prod.marca }}</p>
                <h2>{{ prod.nombre }}</h2>
                <p class="precio">${{ prod.precio }}</p>
              </div>
            </router-link>
          </section>
        </main>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { productService } from '../api/productService'
import { BASE_URL } from '../api/client'

const route = useRoute()
const currentSlide = ref(0)
const gender = computed(() => route.params.gender)
const departments = ref([])
const brands = ref([])
const products = ref([])
const loading = ref(false)

const filters = ref({
    q: '',
    min: null,
    max: null,
    brand: null
})

const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/')) return `${BASE_URL}${url}`; 
  return new URL(`../assets/images/${url}`, import.meta.url).href
}

const fetchContent = async () => {
    loading.value = true
    try {
        const allDepts = await productService.getDepartments()
        departments.value = allDepts
        
        brands.value = await productService.getBrands()

        const slug = gender.value?.toLowerCase() || ''
        const synonyms = {
            'mujer': ['mujer', 'dama', 'femenino'],
            'dama': ['mujer', 'dama', 'femenino'],
            'hombre': ['hombre', 'caballero', 'masculino'],
            'caballero': ['hombre', 'caballero', 'masculino']
        }

        const currentDept = allDepts.find(d => {
            const name = d.nombre.toLowerCase()
            if (name.includes(slug) || slug.includes(name)) return true
            const searchTerms = synonyms[slug] || []
            return searchTerms.some(term => name.includes(term))
        })
        
        if (currentDept) {
            products.value = await productService.getProductsByDepartment(currentDept.departamentoId)
        }
    } catch (err) {
        console.error('Error fetching categories:', err)
    } finally {
        loading.value = false
    }
}

const handleFilter = async () => {
    loading.value = true
    try {
        products.value = await productService.advancedSearch(filters.value)
    } catch (err) {
        console.error('Error filtering:', err)
    } finally {
        loading.value = false
    }
}

const resetFilters = () => {
    filters.value = { q: '', min: null, max: null, brand: null }
    fetchContent()
}

const carouselData = {
  mujer: [
    { img: 'mujer1.jpg', title: 'NEW IN' },
    { img: 'mujer2.jpg', title: 'COLECCIÓN' },
    { img: 'mujer3.jpg', title: 'OFERTAS' },
    { img: 'mujer4.jpg', title: 'STYLE' },
    { img: 'mujer5.jpg', title: 'TENDENCIA' },
    { img: 'mujer6.jpg', title: 'NEW DROP' }
  ],
  hombre: [
    { img: 'hombre1.jpg', title: 'NEW IN' },
    { img: 'hombre2.jpg', title: 'COLECCIÓN' },
    { img: 'hombre3.jpg', title: 'OFERTAS' },
    { img: 'hombre4.jpg', title: 'STYLE' },
    { img: 'hombre5.jpg', title: 'TENDENCIA' },
    { img: 'hombre6.jpg', title: 'NEW DROP' }
  ],
  general: [
    { img: 'mujer1.jpg', title: 'NUEVA TEMPORADA' },
    { img: 'hombre1.jpg', title: 'COLECCIÓN EXCLUSIVA' },
    { img: 'mujer3.jpg', title: 'DESCUBRE MÁS' }
  ]
}

const currentCarousel = computed(() => {
    const key = gender.value?.toLowerCase()
    if (!key) return carouselData.general
    if (key.includes('mujer') || key.includes('dama')) return carouselData.mujer
    if (key.includes('hombre') || key.includes('caballero')) return carouselData.hombre
    return carouselData.general
})

let carouselInterval = null

const startCarousel = () => {
  stopCarousel()
  carouselInterval = setInterval(() => {
    if (currentCarousel.value.length) {
      currentSlide.value = (currentSlide.value + 1) % currentCarousel.value.length
    }
  }, 5000)
}

const stopCarousel = () => {
    if (carouselInterval) {
        clearInterval(carouselInterval)
        carouselInterval = null
    }
}

onMounted(() => {
    fetchContent()
    startCarousel()
})

onUnmounted(() => {
    stopCarousel()
})

watch(gender, () => {
    fetchContent()
    currentSlide.value = 0
})
</script>

<style scoped>
.gender-page { min-height: 100vh; }
.carousel { width: 100%; height: 60vh; position: relative; overflow: hidden; }
.slides { width: 100%; height: 100%; }
.slide { position: absolute; inset: 0; opacity: 0; transition: opacity 1s ease; }
.slide.active { opacity: 1; }
.slide img { width: 100%; height: 100%; object-fit: cover; }
.overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.2); display: flex; flex-direction: column; justify-content: center; align-items: center; color: white; }
.overlay h1 { font-size: 80px; font-weight: 900; }
.overlay button { margin-top: 20px; padding: 12px 30px; background: white; color: black; border: none; font-weight: bold; cursor: pointer; border-radius: 5px; }
.content-wrapper { 
    display: flex; gap: 30px; padding: 40px; 
}

.filters-sidebar {
    width: 250px;
    background: #fff;
    padding: 20px;
    border-radius: 12px;
    height: fit-content;
    position: sticky;
    top: 90px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}

.dark .filters-sidebar { background: #1a1a1a; }

.filter-group { margin-bottom: 25px; }
.filter-group h3 { font-size: 14px; text-transform: uppercase; margin-bottom: 15px; letter-spacing: 1px; }

.filter-group input, .filter-group select {
    width: 100%; padding: 10px; border: 1px solid #eee; border-radius: 6px; background: transparent; color: inherit;
}

.price-range { display: flex; align-items: center; gap: 10px; }

.btn-filter { width: 100%; padding: 12px; background: #000; color: #fff; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; margin-bottom: 10px; }
.dark .btn-filter { background: #fff; color: #000; }
.btn-reset { width: 100%; background: transparent; border: none; font-size: 12px; cursor: pointer; text-decoration: underline; opacity: 0.6; }

.products-main { flex: 1; }

.categorias-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }

.cat-card { background: #fff; border-radius: 12px; overflow: hidden; border: 1px solid #eee; transition: 0.3s; height: auto; text-decoration: none; color: inherit; }
.dark .cat-card { background: #1a1a1a; border-color: #333; }
.cat-card:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.1); }

.img-container { aspect-ratio: 3/4; overflow: hidden; }
.img-container img { width: 100%; height: 100%; object-fit: cover; }

.info { padding: 20px; position: static; background: transparent; color: inherit; }
.brand-tag { font-size: 10px; text-transform: uppercase; color: #888; letter-spacing: 1px; margin-bottom: 5px; }
.info h2 { font-size: 18px; font-weight: bold; color: inherit; text-shadow: none; }
.precio { font-size: 18px; font-weight: 900; margin-top: 10px; color: inherit; }

.loader { display: flex; justify-content: center; align-items: center; height: 100vh; font-size: 24px; font-weight: bold; }
.no-data { text-align: center; padding: 100px 0; font-size: 20px; color: #666; width: 100%; }
</style>
