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
</style>
