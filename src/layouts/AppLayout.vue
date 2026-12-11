<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { LogOut, Menu, Store, User } from '@lucide/vue'

import SidebarNav from '@/components/SidebarNav.vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const initials = computed(() => {
  const name = auth.user?.name || ''
  const parts = name.split(' ').filter(Boolean)
  const value = parts.map((p) => p[0]).join('').slice(0, 2)
  return value.toUpperCase() || 'U'
})

function signOut() {
  auth.logout()
  toast.success('Signed out')
  router.replace('/login')
}
</script>

<template>
  <div class="flex min-h-screen w-full bg-muted/40">
    <!-- Desktop sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-background md:flex"
    >
      <div class="flex h-14 items-center gap-2 border-b px-4">
        <Store class="size-5 text-primary" />
        <span class="text-base font-semibold">POS System</span>
      </div>
      <SidebarNav />
    </aside>

    <div class="flex w-full flex-col md:pl-64">
      <header
        class="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background px-4"
      >
        <!-- Mobile nav -->
        <Sheet>
          <SheetTrigger as-child>
            <Button variant="outline" size="icon" class="md:hidden">
              <Menu class="size-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" class="w-64 p-0">
            <SheetHeader class="border-b p-4">
              <SheetTitle class="flex items-center gap-2">
                <Store class="size-5 text-primary" />
                POS System
              </SheetTitle>
            </SheetHeader>
            <SidebarNav />
          </SheetContent>
        </Sheet>

        <div class="flex-1" />

        <!-- User menu -->
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" class="gap-2 rounded-full p-1">
              <Avatar class="size-7">
                <AvatarFallback class="text-xs">{{ initials }}</AvatarFallback>
              </Avatar>
              <span class="hidden text-sm font-medium sm:inline">{{ auth.user?.name }}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-48">
            <DropdownMenuLabel>{{ auth.user?.email }}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>
              <User class="size-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem @select="signOut">
              <LogOut class="size-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main class="flex-1 p-4 md:p-6">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.12s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}
</style>
