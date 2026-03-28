<template>
  <header :class="{ 'dark': isDark }">
    <div class="logo-container" @click="themeStore.toggleTheme" id="toggleTheme">
      <img :src="logoLight" class="logo logo-light" :style="{ opacity: isDark ? 0 : 1 }">
      <img :src="logoDark" class="logo logo-dark" :style="{ opacity: isDark ? 1 : 0 }">
    </div>
    <nav class="navbar">
      <router-link to="/">
        <div class="logo-text">PERRONSOTA</div>
      </router-link>
      <ul>
        <li v-if="authStore.isAdmin"><router-link to="/admin">Admin</router-link></li>
        <li v-if="!authStore.isAuthenticated">
          <router-link to="/login">Inicia Sesión</router-link>
        </li>
        <li v-else class="user-menu">
          <router-link to="/wishlist">Favoritos</router-link>
          <router-link to="/orders">Mis Pedidos</router-link>
          <span @click="handleLogout" class="logout-btn">Cerrar Sesión</span>
        </li>
        <li><router-link to="/cart">Carrito({{ cartStore.totalCount }})</router-link></li>
      </ul>
    </nav>
  </header>
</template>

<script setup>
import { useThemeStore } from '../stores/theme'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import logoLight from '../assets/images/LogoT.png'
import logoDark from '../assets/images/LogoT_in.png'

const themeStore = useThemeStore()
const cartStore = useCartStore()
const authStore = useAuthStore()
const router = useRouter()
const isDark = computed(() => themeStore.isDark)

const handleLogout = () => {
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
    z-index: 100;
}

.dark header {
    border-bottom: 1px solid #333;
}

.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.logo-text {
    font-size: 20px;
    font-weight: bold;
    letter-spacing: 2px;
}

.navbar ul {
    list-style: none;
    display: flex;
    gap: 20px;
}

.navbar a {
    text-decoration: none;
    color: inherit;
    font-size: 14px;
    transition: color 0.4s ease, opacity 0.3s ease;
}

.navbar a:hover, .logout-btn:hover {
    opacity: 0.6;
}

.user-menu {
    display: flex;
    gap: 20px;
}

.logout-btn {
    cursor: pointer;
    font-size: 14px;
}

.logo-container {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    width: 70px;
    height: 70px;
    cursor: pointer;
}

.logo {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: contain;
    transition: opacity 0.4s ease;
}
</style>
