<script setup>
import { Button } from '@/components/ui/button'
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8">
    <h1 class="text-2xl font-bold text-foreground">
      Test Button Component
    </h1>
    
    <div class="flex flex-wrap items-center gap-3">
      <Button>Default Button</Button>
      <Button variant="secondary">Secondary Button</Button>
      <Button variant="destructive">Destructive Button</Button>
      <Button variant="outline">Outline Button</Button>
      <Button variant="ghost">Ghost Button</Button>
    </div>
  </div>
</template>