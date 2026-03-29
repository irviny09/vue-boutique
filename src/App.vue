<template>
  <div id="app-container" :class="{ 'dark': themeStore.isDark }">
    <TheNavbar v-if="!isAdminPage" />
    
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>

    <PageTransition ref="transitionOverlay" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useThemeStore } from './stores/theme'
import TheNavbar from './components/TheNavbar.vue'
import PageTransition from './components/PageTransition.vue'

const route = useRoute()
const themeStore = useThemeStore()
const transitionOverlay = ref(null)

const isAdminPage = computed(() => route.path === '/admin')

// Logic to trigger the logo transition on route change
watch(() => route.path, () => {
  if (transitionOverlay.value) {
    transitionOverlay.value.startTransition(() => {
        // This callback is called when the overlay is fully visible
    })
  }
})
</script>

<style>
/* GLOBAL STYLES */
#app-container {
  min-height: 100vh;
  transition: background-color 0.4s ease, color 0.4s ease;
  background-color: #ffffff;
  color: #000;
  overflow-y: auto;
}

#app-container.dark {
  background-color: #111;
  color: #fff;
}


/* ROUTE TRANSITION */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* RESTORE GLOBAL STYLES FROM ORIGINAL */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Outfit', sans-serif; /* Modern font fallback */
}

/* =========================================
   RESPONSIVE GLOBAL - MOBILE FIRST
   ========================================= */
@media (max-width: 768px) {

  /* --- NAVBAR --- */
  header {
    padding: 0 15px !important;
    height: 60px !important;
  }

  .navbar ul {
    gap: 10px !important;
    font-size: 12px !important;
  }

  .user-menu {
    gap: 8px !important;
  }

  .logo-container {
    width: 50px !important;
    height: 50px !important;
  }

  /* --- CAROUSEL --- */
  .overlay h1 {
    font-size: 36px !important;
  }

  .carousel {
    height: 40vh !important;
  }

  /* --- PRODUCT GRIDS --- */
  .categorias-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 10px !important;
    padding: 15px !important;
  }

  /* --- SIDEBAR FILTERS --- */
  .content-wrapper {
    flex-direction: column !important;
    padding: 15px !important;
  }

  .filters-sidebar {
    width: 100% !important;
    position: static !important;
  }

  /* --- PRODUCT DETAIL --- */
  .product-detail-layout {
    flex-direction: column !important;
  }

  .thumbnails {
    flex-direction: row !important;
    overflow-x: auto !important;
  }

  /* --- HOME GRID --- */
  .home-grid,
  .featured-grid {
    grid-template-columns: repeat(2, 1fr) !important;
  }

  /* --- CART --- */
  .cart-layout {
    flex-direction: column !important;
  }

  /* --- ORDERS --- */
  .order-body {
    flex-direction: column !important;
    gap: 15px !important;
  }

  /* --- WISHLIST GRID --- */
  .product-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 15px !important;
  }

  /* --- GENERAL SPACING --- */
  h1 { font-size: 22px !important; }
  h2 { font-size: 18px !important; }
}

@media (max-width: 400px) {
  .categorias-grid {
    grid-template-columns: 1fr !important;
  }

  .product-grid {
    grid-template-columns: 1fr !important;
  }

  .navbar ul {
    gap: 6px !important;
    font-size: 11px !important;
  }
}
</style>
