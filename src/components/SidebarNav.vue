<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  BarChart3,
  Boxes,
  Building2,
  CircleUser,
  ClipboardList,
  LayoutDashboard,
  Package,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  Store,
  Tags,
  Truck,
  Users,
} from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const auth = useAuthStore()

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/' },
  { label: 'POS Terminal', icon: ShoppingCart, to: '/pos', permission: 'sale.create' },
  { label: 'Products', icon: Package, to: '/products', permission: 'product.read' },
  { label: 'Categories', icon: Tags, to: '/categories', permission: 'category.read' },
  { label: 'Inventory', icon: Boxes, to: '/inventory', permission: 'inventory.read' },
  { label: 'Sales', icon: ReceiptText, to: '/sales', permission: 'sale.read' },
  { label: 'Purchases', icon: ClipboardList, to: '/purchase-orders', permission: 'purchase.read' },
  { label: 'Suppliers', icon: Truck, to: '/suppliers', permission: 'supplier.read' },
  { label: 'Customers', icon: Users, to: null },
  { label: 'Reports', icon: BarChart3, to: '/reports', permission: 'report.view' },
  { label: 'Users', icon: CircleUser, to: '/users', permission: 'user.read' },
  { label: 'Roles', icon: ShieldCheck, to: '/roles', permission: 'role.read' },
  { label: 'Branches', icon: Store, to: '/branches', permission: 'branch.read' },
  { label: 'Organization', icon: Building2, to: '/organization', permission: 'settings.manage' },
]

const visibleItems = computed(() =>
  navItems.filter((item) => !item.permission || auth.hasPermission(item.permission)),
)

function navClass(item) {
  if (!item.to) {
    return 'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground/60 cursor-not-allowed'
  }
  const active = route.path === item.to
  return [
    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
    active
      ? 'bg-primary text-primary-foreground'
      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
  ]
}
</script>

<template>
  <nav class="flex flex-1 flex-col gap-1 p-2">
    <component
      :is="item.to ? RouterLink : 'button'"
      v-for="item in visibleItems"
      :key="item.label"
      v-bind="item.to ? { to: item.to } : { type: 'button', disabled: true }"
      :class="navClass(item)"
    >
      <component :is="item.icon" class="size-4 shrink-0" />
      <span class="flex-1 text-left">{{ item.label }}</span>
      <Badge v-if="!item.to" variant="outline" class="text-[10px]">Soon</Badge>
    </component>
  </nav>
</template>
