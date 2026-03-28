import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { cartService } from '../api/cartService'
import { useAuthStore } from './auth'

export const useCartStore = defineStore('cart', () => {
    const items = ref([])
    const loading = ref(false)
    const error = ref(null)
    const authStore = useAuthStore()

    // Sincronizar con el servidor si está autenticado
    const fetchCart = async () => {
        if (!authStore.isAuthenticated) return;
        
        loading.value = true;
        try {
            const data = await cartService.getCart();
            items.value = Array.isArray(data) ? data : [data]; // Ajustar según si devuelve lista o objeto envoltorio
        } catch (err) {
            console.error('Error al cargar carrito:', err);
            error.value = 'No se pudo cargar el carrito';
        } finally {
            loading.value = false;
        }
    }

    const totalCount = computed(() => {
        return items.value.reduce((acc, item) => acc + (item.cantidad || 1), 0)
    })

    const totalAmount = computed(() => {
        return items.value.reduce((acc, item) => acc + (parseFloat(item.subtotal) || 0), 0)
    })

    const addItem = async (varianteId, cantidad = 1) => {
        if (authStore.isAuthenticated) {
            try {
                await cartService.addToCart(varianteId, cantidad);
                await fetchCart(); 
                return { success: true };
            } catch (err) {
                console.error('Error al agregar al carrito:', err);
                return { success: false, error: 'server' };
            }
        } else {
            return { success: false, error: 'auth' };
        }
    }

    const updateQuantity = async (id, nuevaCantidad) => {
        if (authStore.isAuthenticated) {
            try {
                await cartService.updateQuantity(id, nuevaCantidad);
                await fetchCart();
                return true;
            } catch (err) {
                console.error('Error al actualizar cantidad:', err);
                return false;
            }
        }
    }

    const removeItem = async (id) => {
        if (authStore.isAuthenticated) {
            try {
                await cartService.removeFromCart(id);
                await fetchCart();
                return true;
            } catch (err) {
                console.error('Error al eliminar del carrito:', err);
                return false;
            }
        }
    }

    const clearCart = async () => {
        if (authStore.isAuthenticated) {
            try {
                await cartService.clearCart();
                items.value = [];
                return true;
            } catch (err) {
                console.error('Error al vaciar el carrito:', err);
                return false;
            }
        } else {
            items.value = [];
        }
    }

    return { 
        items, 
        loading,
        error,
        totalCount, 
        totalAmount,
        fetchCart, 
        addItem, 
        updateQuantity,
        removeItem, 
        clearCart 
    }
})
