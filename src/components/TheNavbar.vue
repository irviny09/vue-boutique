<template>
  <header :class="{ 'dark': isDark }">
    <!-- LOGO (centro) -->
    <div class="logo-container" @click="themeStore.toggleTheme" id="toggleTheme">
      <img :src="logoLight" class="logo logo-light" :style="{ opacity: isDark ? 0 : 1 }">
      <img :src="logoDark" class="logo logo-dark" :style="{ opacity: isDark ? 1 : 0 }">
    </div>

    <nav class="navbar">
      <!-- Marca (izquierda) -->
      <router-link to="/" class="brand-link">
        <div class="logo-text">PERRONSOTA</div>
      </router-link>

      <!-- Links Desktop (derecha) -->
      <ul class="nav-links desktop-nav">
        <li v-if="authStore.isAdmin"><router-link to="/admin">Admin</router-link></li>
        <li v-if="!authStore.isAuthenticated">
          <router-link to="/login">Inicia Sesión</router-link>
        </li>
        <li v-else class="user-menu">
          <router-link to="/wishlist">Favoritos</router-link>
          <router-link to="/orders">Mis Pedidos</router-link>
          <span @click="handleLogout" class="logout-btn">Cerrar Sesión</span>
        </li>
        <li><router-link to="/cart" class="cart-link">🛒 {{ cartStore.totalCount }}</router-link></li>
      </ul>

      <!-- Botón Hamburguesa (solo mobile) -->
      <button class="hamburger" @click="menuOpen = !menuOpen" :class="{ open: menuOpen }">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </nav>

    <!-- Menú Mobile Desplegable -->
    <div class="mobile-menu" :class="{ open: menuOpen }" @click="menuOpen = false">
      <router-link to="/">🏠 Inicio</router-link>
      <router-link to="/cart">🛒 Carrito ({{ cartStore.totalCount }})</router-link>
      <template v-if="authStore.isAuthenticated">
        <router-link to="/wishlist">❤️ Favoritos</router-link>
        <router-link to="/orders">📦 Mis Pedidos</router-link>
        <router-link v-if="authStore.isAdmin" to="/admin">⚙️ Admin</router-link>
        <span @click="handleLogout" class="mobile-logout">🚪 Cerrar Sesión</span>
      </template>
      <template v-else>
        <router-link to="/login">👤 Inicia Sesión</router-link>
      </template>
    </div>
  </header>
</template>

<script setup>
import { useThemeStore } from '../stores/theme'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { computed, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import logoLight from '../assets/images/LogoT.png'
import logoDark from '../assets/images/LogoT_in.png'

const themeStore = useThemeStore()
const cartStore = useCartStore()
const authStore = useAuthStore()
const router = useRouter()
const isDark = computed(() => themeStore.isDark)
const menuOpen = ref(false)

const handleLogout = () => {
    menuOpen.value = false
    authStore.logout()
    router.push('/')
}
</script>

<style scoped>
header {
    position: relative;
    height: 70px;
    padding: 0 40px;
    border-bottom: 1px solid #ddd;
    display: flex;
    align-items: center;
    transition: border-color 0.4s ease;
    background-color: inherit;
    z-index: 200;
}

.dark header { border-bottom: 1px solid #333; }

.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.brand-link { text-decoration: none; color: inherit; }
.logo-text { font-size: 20px; font-weight: bold; letter-spacing: 2px; }

/* ---- DESKTOP NAV ---- */
.nav-links {
    list-style: none;
    display: flex;
    gap: 20px;
    align-items: center;
}

.nav-links a, .logout-btn, .cart-link {
    text-decoration: none;
    color: inherit;
    font-size: 14px;
    transition: opacity 0.3s ease;
    cursor: pointer;
}

.nav-links a:hover, .logout-btn:hover { opacity: 0.6; }

.user-menu { display: flex; gap: 20px; align-items: center; }

.cart-link { font-weight: bold; }

/* ---- LOGO ---- */
.logo-container {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    width: 70px;
    height: 70px;
    cursor: pointer;
    z-index: 10;
}

.logo {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: contain;
    transition: opacity 0.4s ease;
}

/* ---- HAMBURGER ---- */
.hamburger {
    display: none;
    flex-direction: column;
    gap: 5px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 5px;
    z-index: 210;
}

.hamburger span {
    display: block;
    width: 24px;
    height: 2px;
    background: currentColor;
    transition: all 0.3s ease;
    transform-origin: center;
}

.hamburger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.hamburger.open span:nth-child(2) { opacity: 0; transform: scaleX(0); }
.hamburger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* ---- MOBILE MENU ---- */
.mobile-menu {
    position: fixed;
    top: 0;
    right: -100%;
    width: 75%;
    max-width: 300px;
    height: 100vh;
    background: #fff;
    box-shadow: -5px 0 20px rgba(0,0,0,0.15);
    padding: 90px 30px 30px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    transition: right 0.35s ease;
    z-index: 205;
}

.dark .mobile-menu { background: #111; }

.mobile-menu.open { right: 0; }

.mobile-menu a, .mobile-logout {
    text-decoration: none;
    color: inherit;
    font-size: 18px;
    font-weight: 600;
    padding: 10px 0;
    border-bottom: 1px solid #eee;
    cursor: pointer;
    display: block;
}

.dark .mobile-menu a, .dark .mobile-logout { border-bottom-color: #333; }

/* ---- RESPONSIVE ---- */
@media (max-width: 768px) {
    header { padding: 0 20px; }

    .desktop-nav { display: none; }
    .hamburger { display: flex; }

    .logo-container {
        width: 50px;
        height: 50px;
    }

    .logo-text { font-size: 16px; letter-spacing: 1px; }
}
</style>
