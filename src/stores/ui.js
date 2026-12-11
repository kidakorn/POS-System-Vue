import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const isNavigating = ref(false)

  function startNavigation() {
    isNavigating.value = true
  }

  function endNavigation() {
    isNavigating.value = false
  }

  return { isNavigating, startNavigation, endNavigation }
})
