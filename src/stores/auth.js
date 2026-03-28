import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authService } from '../api/authService';
import { userService } from '../api/userService';

export const useAuthStore = defineStore('auth', () => {
    const user = ref(JSON.parse(localStorage.getItem('user')) || null);
    const token = ref(localStorage.getItem('token') || '');
    const loading = ref(false);
    const error = ref(null);

    const isAuthenticated = computed(() => !!token.value);
    const isAdmin = computed(() => user.value?.role === 'Administrador');

    const login = async (credentials) => {
        loading.value = true;
        error.value = null;
        try {
            const data = await authService.login(credentials);
            token.value = data.token;
            localStorage.setItem('token', data.token);
            
            // Obtener el perfil del usuario después del login satisfactorio
            await fetchProfile();
            return true;
        } catch (err) {
            error.value = err.response?.data?.message || 'Error al iniciar sesión';
            return false;
        } finally {
            loading.value = false;
        }
    };

    const fetchProfile = async () => {
        try {
            const userData = await userService.getProfile();
            user.value = userData;
            localStorage.setItem('user', JSON.stringify(userData));
        } catch (err) {
            console.error('Error al obtener el perfil:', err);
        }
    };

    const register = async (userData) => {
        loading.value = true;
        error.value = null;
        try {
            await authService.register(userData);
            return true;
        } catch (err) {
            error.value = err.response?.data?.message || 'Error al registrarte';
            return false;
        } finally {
            loading.value = false;
        }
    };

    const logout = () => {
        authService.logout();
        user.value = null;
        token.value = '';
        // Limpiar otros estados si es necesario
    };

    return { 
        user, 
        token, 
        loading, 
        error, 
        isAuthenticated,
        isAdmin,
        login, 
        register, 
        logout,
        fetchProfile
    };
});
