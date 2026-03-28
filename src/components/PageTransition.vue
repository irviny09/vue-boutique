<template>
  <div :class="['page-transition', { 'active': isActive, 'exit': isExiting }]">
    <img :src="logo" class="transition-logo">
  </div>
</template>

<script setup>
import { ref } from 'vue'
import logo from '../assets/images/LogoT_in.png'

const isActive = ref(false)
const isExiting = ref(false)

const startTransition = (callback) => {
  isActive.value = true
  setTimeout(() => {
    callback()
    isActive.value = false
    isExiting.value = true
    setTimeout(() => {
      isExiting.value = false
    }, 700)
  }, 700)
}

defineExpose({ startTransition })
</script>

<style scoped>
.page-transition {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: #000;
    z-index: 9999;
    display: flex;
    justify-content: center;
    align-items: center;
    transform: translateY(100%);
    transition: transform 0.7s cubic-bezier(0.77, 0, 0.175, 1);
    pointer-events: none;
}

.transition-logo {
    width: 90px;
    opacity: 0;
    transform: scale(0.8);
    transition: 0.4s ease;
}

.page-transition.active {
    transform: translateY(0);
    pointer-events: all;
}

.page-transition.active .transition-logo {
    opacity: 1;
    transform: scale(1);
}

.page-transition.exit {
    transform: translateY(-100%);
}

.page-transition.exit .transition-logo {
    opacity: 0;
    transform: scale(1.2);
}
</style>
