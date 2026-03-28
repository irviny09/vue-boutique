import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import HomeView from '../views/HomeView.vue'
import GenderView from '../views/GenderView.vue'
import LoginView from '../views/LoginView.vue'
import CartView from '../views/CartView.vue'
import AdminView from '../views/AdminView.vue'
import ProductDetailView from '../views/ProductDetailView.vue'
import OrderHistoryView from '../views/OrderHistoryView.vue'
import WishlistView from '../views/WishlistView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/gender/:gender', component: GenderView },
  { path: '/login', component: LoginView },
  { path: '/cart', component: CartView, meta: { requiresAuth: true } },
  { path: '/admin', component: AdminView, meta: { requiresAdmin: true } },
  { path: '/product/:id', component: ProductDetailView },
  { path: '/orders', component: OrderHistoryView, meta: { requiresAuth: true } },
  { path: '/wishlist', component: WishlistView, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // Proteger rutas que requieren Auth
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } 
  // Proteger rutas de Admin
  else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    next('/') // Redirigir a inicio si no es admin
  }
  else {
    next()
  }
})

export default router
