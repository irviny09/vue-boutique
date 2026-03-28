<template>
  <section class="categorias">
    <router-link 
      v-for="dept in departments" 
      :key="dept.departamentoId"
      :to="`/gender/${dept.nombre.toLowerCase()}`" 
      class="card"
    >
      <!-- Usar imágenes temáticas si coinciden, sino una genérica -->
      <img :src="getDeptImage(dept.nombre, 'base')" class="img base">
      <img :src="getDeptImage(dept.nombre, 'hover')" class="img hover">
      <h2>{{ dept.nombre.toUpperCase() }}</h2>
    </router-link>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { productService } from '../api/productService'
import modeloM from '../assets/images/modeloM.png'
import modeloMBano from '../assets/images/modeloM_Baño.png'
import modeloH from '../assets/images/modeloH.png'
import modeloHBano from '../assets/images/modeloH_Baño.png'

const departments = ref([])

onMounted(async () => {
    try {
        departments.value = await productService.getDepartments()
    } catch (error) {
        console.error('Error fetching departments:', error)
    }
})

const getDeptImage = (name, type) => {
    const lowerName = name.toLowerCase()
    if (lowerName.includes('mujer') || lowerName.includes('dama')) {
        return type === 'base' ? modeloM : modeloMBano
    }
    if (lowerName.includes('hombre') || lowerName.includes('caballero')) {
        return type === 'base' ? modeloH : modeloHBano
    }
    // Placeholder para otros departamentos
    return 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80'
}
</script>

<style scoped>
.categorias {
    display: flex;
    height: calc(100vh - 70px);
    padding: 10px; 
    gap: 10px;     
}

.card {
    flex: 1;
    position: relative;
    overflow: hidden;
    cursor: pointer;
    border-radius: 12px; 
}

.card img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: opacity 0.5s ease, transform 0.6s ease;
}

.card .base {
    opacity: 1;
}

.card .hover {
    opacity: 0;
}

.card:hover .base {
    opacity: 0;
}

.card:hover .hover {
    opacity: 1;
}

.card:hover img {
    transform: scale(1.03);
}

.card h2 {
    position: absolute;
    bottom: 30px;
    left: 30px;
    color: white;
    font-size: 70px;
    font-weight: 900;
    letter-spacing: 4px;
    transition: transform 0.4s ease;
    z-index: 2;
}

.card:hover h2 {
    transform: translateY(-5px);
}

.card::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.5), transparent);
    transition: background 0.4s ease;
}

.dark .card::after {
    background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
}
</style>
