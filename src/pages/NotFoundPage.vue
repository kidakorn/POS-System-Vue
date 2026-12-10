<script setup>
import { Button } from '@/components/ui/button'
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 py-24">
    <p class="text-sm font-medium text-muted-foreground">404</p>
    <h1 class="text-2xl font-semibold">Page not found</h1>
    <p class="text-sm text-muted-foreground">
      The page you are looking for does not exist.
    </p>
    <RouterLink to="/">
      <Button variant="outline">Go to dashboard</Button>
    </RouterLink>
  </div>
</template>
