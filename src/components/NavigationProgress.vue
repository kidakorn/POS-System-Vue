<script setup>
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <div
    v-if="ui.isNavigating"
    class="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden"
  >
    <div class="nav-progress-bar h-full bg-primary" />
  </div>
</template>

<style scoped>
.nav-progress-bar {
  width: 40%;
  animation: nav-progress 1.2s ease-in-out infinite;
}

@keyframes nav-progress {
  0% {
    margin-left: -40%;
  }
  100% {
    margin-left: 100%;
  }
}
</style>
