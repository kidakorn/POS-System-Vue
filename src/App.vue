<script setup>
import NavigationProgress from '@/components/NavigationProgress.vue'
import { Toaster } from '@/components/ui/sonner'
</script>

<template>
  <NavigationProgress />
  <RouterView />
  <Toaster />
</template>
