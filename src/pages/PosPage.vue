<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Image as ImageIcon, Minus, Plus, Search, ShoppingCart, Trash2 } from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import CheckoutDialog from '@/components/CheckoutDialog.vue'
import ReceiptModal from '@/components/ReceiptModal.vue'
import * as branchesApi from '@/services/branches'
import * as inventoryApi from '@/services/inventory'
import * as productsApi from '@/services/products'
import { useCartStore } from '@/stores/cart'

const cart = useCartStore()

const branches = ref([])
const branchId = ref('')
const search = ref('')
const products = ref([])
const loading = ref(false)
const stockMap = ref({})

const checkoutOpen = ref(false)
const receiptOpen = ref(false)
const lastSale = ref(null)

function money(value) {
  return Number(value).toFixed(2)
}

function formatDateTime(value) {
  return value ? new Date(value).toLocaleString() : ''
}

async function loadBranches() {
  branches.value = await branchesApi.listBranches()
  if (!branchId.value && branches.value.length) {
    branchId.value = branches.value[0].id
  }
}

async function loadProducts() {
  loading.value = true
  try {
    products.value = await productsApi.listProducts({
      status: 'active',
      search: search.value || undefined,
    })
  } finally {
    loading.value = false
  }
}

async function loadStock() {
  if (!branchId.value) return
  const inventory = await inventoryApi.listInventory({ branchId: branchId.value })
  stockMap.value = {}
  for (const item of inventory) {
    stockMap.value[item.productId] = item.quantity
  }
}

function stockFor(productId) {
  return stockMap.value[productId] ?? 0
}

function cartQuantity(productId) {
  return cart.items.find((i) => i.productId === productId)?.quantity ?? 0
}

function addProduct(product) {
  cart.addProduct(product)
}

async function onSearchEnter() {
  const term = search.value.trim()
  if (!term) return
  const results = await productsApi.listProducts({ search: term, status: 'active' })
  const exact = results.find(
    (p) => p.sku.toLowerCase() === term.toLowerCase() || p.barcode === term,
  )
  if (exact) {
    cart.addProduct(exact)
    search.value = ''
    toast.success(`Added ${exact.name}`)
  }
}

function onCheckoutCompleted(sale) {
  checkoutOpen.value = false
  lastSale.value = sale
  receiptOpen.value = true
  cart.clear()
  loadStock()
}

let debounce
watch(search, () => {
  clearTimeout(debounce)
  debounce = setTimeout(loadProducts, 250)
})

watch(branchId, () => {
  loadStock()
})

onMounted(() => {
  loadBranches()
  loadProducts()
  loadStock()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">POS Terminal</h1>
        <p class="text-sm text-muted-foreground">Select products to build a sale.</p>
      </div>
      <Select v-model="branchId" class="w-full sm:w-56">
        <SelectTrigger>
          <SelectValue placeholder="Select branch" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="b in branches" :key="b.id" :value="b.id">
            {{ b.name }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1fr_380px]">
      <!-- Product picker -->
      <div class="flex flex-col gap-4">
        <div class="relative">
          <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            v-model="search"
            class="pl-8"
            placeholder="Search or scan barcode…"
            @keyup.enter="onSearchEnter"
          />
        </div>

        <div v-if="loading" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <Skeleton v-for="i in 6" :key="i" class="h-24 w-full" />
        </div>
        <div v-else-if="products.length === 0" class="rounded-md border py-12 text-center text-muted-foreground">
          No products found.
        </div>
        <div v-else class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <button
            v-for="product in products"
            :key="product.id"
            type="button"
            class="flex flex-col gap-2 overflow-hidden rounded-md border p-3 text-left transition-colors hover:bg-accent"
            @click="addProduct(product)"
          >
            <div
              class="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded bg-muted"
            >
              <img
                v-if="product.image"
                :src="product.image"
                :alt="product.name"
                class="h-full w-full object-cover"
              />
              <ImageIcon v-else class="size-8 text-muted-foreground" />
            </div>
            <div class="flex items-start justify-between gap-2">
              <span class="font-medium leading-tight">{{ product.name }}</span>
              <Badge v-if="stockFor(product.id) <= 0" variant="destructive">Out</Badge>
            </div>
            <span class="text-xs text-muted-foreground">{{ product.sku }}</span>
            <div class="flex items-center justify-between">
              <span class="font-semibold">{{ money(product.sellingPrice) }}</span>
              <span class="text-xs text-muted-foreground">Stock: {{ stockFor(product.id) }}</span>
            </div>
          </button>
        </div>
      </div>

      <!-- Cart -->
      <div class="flex flex-col rounded-md border bg-background">
        <div class="flex items-center justify-between border-b px-4 py-3">
          <div class="flex items-center gap-2 font-medium">
            <ShoppingCart class="size-4" />
            Cart
            <Badge variant="secondary">{{ cart.itemCount }}</Badge>
          </div>
          <Button v-if="cart.items.length" variant="ghost" size="sm" @click="cart.clear()">
            Clear
          </Button>
        </div>

        <div class="flex-1 overflow-auto p-3">
          <div v-if="cart.items.length === 0" class="py-12 text-center text-sm text-muted-foreground">
            Cart is empty.
          </div>
          <div v-else class="flex flex-col gap-2">
            <div
              v-for="item in cart.items"
              :key="item.productId"
              class="flex items-center justify-between gap-2 rounded-md border p-2"
            >
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-medium">{{ item.name }}</div>
                <div class="text-xs text-muted-foreground">{{ money(item.price) }} each</div>
                <div
                  v-if="item.quantity > stockFor(item.productId)"
                  class="text-xs font-medium text-destructive"
                >
                  Only {{ stockFor(item.productId) }} in stock
                </div>
              </div>
              <div class="flex items-center gap-1">
                <Button variant="outline" size="icon-sm" @click="cart.decrement(item.productId)">
                  <Minus class="size-4" />
                </Button>
                <span class="w-8 text-center text-sm font-medium">{{ item.quantity }}</span>
                <Button variant="outline" size="icon-sm" @click="cart.increment(item.productId)">
                  <Plus class="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="text-destructive"
                  @click="cart.removeItem(item.productId)"
                >
                  <Trash2 class="size-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-2 border-t px-4 py-3">
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">Subtotal</span>
            <span>{{ money(cart.subtotal) }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">Tax</span>
            <span>{{ money(cart.taxTotal) }}</span>
          </div>
          <div class="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{{ money(cart.total) }}</span>
          </div>
          <Button
            class="mt-1 w-full"
            :disabled="cart.items.length === 0 || !branchId"
            @click="checkoutOpen = true"
          >
            Checkout
          </Button>
        </div>
      </div>
    </div>

    <CheckoutDialog
      v-model:open="checkoutOpen"
      :branch-id="branchId"
      :total="cart.total"
      @completed="onCheckoutCompleted"
    />

    <ReceiptModal v-model:open="receiptOpen" :sale="lastSale" />
  </div>

  <!-- Print-only receipt (hidden on screen, shown when printing) -->
  <Teleport to="body">
    <div v-if="lastSale" class="receipt-print">
      <div class="text-center font-semibold">POS System</div>
      <div class="text-center">Receipt No: {{ lastSale.saleNumber }}</div>
      <div class="text-center text-xs">{{ formatDateTime(lastSale.createdAt) }}</div>
      <div class="my-2 border-t border-dashed border-black"></div>
      <div>Branch: {{ lastSale.branchName }}</div>
      <div>Cashier: {{ lastSale.cashier }}</div>
      <div class="my-2 border-t border-dashed border-black"></div>
      <div v-for="item in lastSale.items" :key="item.productId" class="mb-1">
        <div>{{ item.productName }}</div>
        <div class="flex justify-between text-xs">
          <span>{{ item.quantity }} x {{ money(item.price) }}</span>
          <span>{{ money(item.total) }}</span>
        </div>
      </div>
      <div class="my-2 border-t border-dashed border-black"></div>
      <div class="flex justify-between">
        <span>Subtotal</span>
        <span>{{ money(lastSale.subtotal) }}</span>
      </div>
      <div class="flex justify-between">
        <span>Tax</span>
        <span>{{ money(lastSale.taxTotal) }}</span>
      </div>
      <div class="flex justify-between font-semibold">
        <span>Total</span>
        <span>{{ money(lastSale.total) }}</span>
      </div>
      <div class="my-2 border-t border-dashed border-black"></div>
      <div v-for="(p, index) in lastSale.payments" :key="index" class="flex justify-between">
        <span>{{ p.paymentMethodName }}</span>
        <span>{{ money(p.amount) }}</span>
      </div>
    </div>
  </Teleport>
</template>
