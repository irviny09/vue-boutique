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
/* ===== DESKTOP ===== */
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
    text-decoration: none;
}

.card img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: opacity 0.5s ease, transform 0.6s ease;
}

.card .base { opacity: 1; }
.card .hover { opacity: 0; }
.card:hover .base { opacity: 0; }
.card:hover .hover { opacity: 1; }
.card:hover img { transform: scale(1.03); }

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
    text-shadow: 0 2px 20px rgba(0,0,0,0.6);
}

.card:hover h2 { transform: translateY(-5px); }

.card::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.55), transparent 60%);
    transition: background 0.4s ease;
    z-index: 1;
}

.card:hover::after {
    background: linear-gradient(to top, rgba(0,0,0,0.4), transparent 60%);
}

/* ===== TABLET (≤ 900px) ===== */
@media (max-width: 900px) {
    .categorias {
        height: auto;
        flex-wrap: wrap;
        padding: 12px;
        gap: 12px;
    }

    .card {
        flex: 1 1 calc(50% - 6px); /* 2 columnas */
        height: 45vw;
        min-height: 160px;
    }

    .card h2 {
        font-size: 32px;
        letter-spacing: 2px;
        bottom: 20px;
        left: 20px;
    }
}

/* ===== MOBILE (≤ 480px) ===== */
@media (max-width: 480px) {
    .categorias {
        flex-direction: column;
        height: auto;
        padding: 10px;
        gap: 10px;
    }

    .card {
        flex: none;
        width: 100%;
        height: 50vw;
        min-height: 150px;
    }

    .card h2 {
        font-size: 26px;
        letter-spacing: 1px;
        bottom: 15px;
        left: 15px;
    }
}
</style>

