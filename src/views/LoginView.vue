<template>
  <div class="login-container">
    <div class="login-box">
      <!-- LOGIN FORM -->
      <form v-if="isLogin" @submit.prevent="handleLogin" class="form">
        <h2>Iniciar Sesión</h2>
        <div class="input-group">
          <label>Correo Electrónico</label>
          <input type="email" v-model="email" required>
        </div>
        <div class="input-group">
          <label>Contraseña</label>
          <input type="password" v-model="password" required>
        </div>
        <div v-if="authStore.error" class="error-msg">{{ authStore.error }}</div>
        <button type="submit" :disabled="authStore.loading">
          {{ authStore.loading ? 'Entrando...' : 'Entrar' }}
        </button>
        <p class="switch">
          ¿No tienes cuenta?
          <span @click="isLogin = false">Crear cuenta</span>
        </p>
      </form>

      <!-- REGISTER FORM -->
      <form v-else @submit.prevent="handleRegister" class="form">
        <h2>Crear Cuenta</h2>
        <div class="input-group">
          <label>Nombre</label>
          <input type="text" v-model="name" required>
        </div>
        <div class="grid-inputs">
          <div class="input-group">
            <label>Apellido Paterno</label>
            <input type="text" v-model="lastNameP" required>
          </div>
          <div class="input-group">
            <label>Apellido Materno</label>
            <input type="text" v-model="lastNameM" required>
          </div>
        </div>
        <div class="input-group">
          <label>Teléfono</label>
          <input type="tel" v-model="phone" required>
        </div>
        <div class="input-group">
          <label>Correo Electrónico</label>
          <input type="email" v-model="email" required>
        </div>
        <div class="input-group">
          <label>Contraseña</label>
          <input type="password" v-model="password" required>
        </div>
        <div v-if="authStore.error" class="error-msg">{{ authStore.error }}</div>
        <button type="submit" :disabled="authStore.loading">
          {{ authStore.loading ? 'Registrando...' : 'Registrarse' }}
        </button>
        <p class="switch">
          ¿Ya tienes cuenta?
          <span @click="isLogin = true">Iniciar sesión</span>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const isLogin = ref(true)
const email = ref('')
const password = ref('')
const name = ref('')
const lastNameP = ref('')
const lastNameM = ref('')
const phone = ref('')

const handleLogin = async () => {
    const success = await authStore.login({
        email: email.value,
        password: password.value
    })
    
    if (success) {
        if (authStore.isAdmin) {
            router.push('/admin')
        } else {
            router.push('/')
        }
    }
}

const handleRegister = async () => {
    const success = await authStore.register({
        nombre: name.value,
        apellidoPaterno: lastNameP.value,
        email: email.value,
        password: password.value,
        telefono: phone.value
    })

    if (success) {
        isLogin.value = true
        alert('Cuenta creada con éxito. Ahora puedes iniciar sesión.')
    }
}
</script>

<style scoped>
.login-container {
    height: calc(100vh - 70px);
    display: flex;
    justify-content: center;
    align-items: center;
    background: inherit;
}

.login-box {
    width: 100%;
    max-width: 400px;
    padding: 40px;
    border: 1px solid #ddd;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.dark .login-box {
    border-color: #333;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
}

h2 {
    margin-bottom: 30px;
    font-size: 24px;
    text-align: center;
}

.input-group {
    margin-bottom: 20px;
}

.input-group label {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    opacity: 0.8;
}

.input-group input {
    width: 100%;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 6px;
    background: transparent;
    color: inherit;
}

.dark .input-group input {
    border-color: #444;
}

.grid-inputs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}

button {
    width: 100%;
    padding: 14px;
    background: #000;
    color: #fff;
    border: none;
    border-radius: 6px;
    font-weight: bold;
    cursor: pointer;
    margin-top: 10px;
}

.dark button {
    background: #fff;
    color: #000;
}

.switch {
    margin-top: 20px;
    text-align: center;
    font-size: 14px;
}

.switch span {
    font-weight: bold;
    cursor: pointer;
    text-decoration: underline;
    margin-left: 5px;
}
.error-msg {
    background: rgba(255, 0, 0, 0.1);
    color: #ff4444;
    padding: 10px;
    border-radius: 6px;
    margin-bottom: 20px;
    font-size: 14px;
    text-align: center;
}

button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}
</style>
