<script setup>
import { onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Image as ImageIcon, MoreHorizontal, Plus, Search } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import * as categoriesApi from '@/services/categories'
import * as productsApi from '@/services/products'

const loading = ref(true)
const products = ref([])
const categories = ref([])

const search = ref('')
const categoryFilter = ref('all')
const statusFilter = ref('all')

const dialogOpen = ref(false)
const editing = ref(null)
const saving = ref(false)
const form = ref({
  name: '',
  sku: '',
  barcode: '',
  categoryId: 'none',
  costPrice: 0,
  sellingPrice: 0,
  taxRate: 0,
  status: 'active',
  image: '',
})
const formErrors = ref({})

const deleteOpen = ref(false)
const deleteTarget = ref(null)
const deleting = ref(false)

function formatMoney(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

function toMoney(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

async function load() {
  loading.value = true
  try {
    products.value = await productsApi.listProducts({
      search: search.value || undefined,
      categoryId: categoryFilter.value === 'all' ? undefined : categoryFilter.value,
      status: statusFilter.value === 'all' ? undefined : statusFilter.value,
    })
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  categories.value = await categoriesApi.listCategories()
}

function openCreate() {
  editing.value = null
  form.value = {
    name: '',
    sku: '',
    barcode: '',
    categoryId: 'none',
    costPrice: 0,
    sellingPrice: 0,
    taxRate: 0,
    status: 'active',
    image: '',
  }
  formErrors.value = {}
  dialogOpen.value = true
}

function openEdit(product) {
  editing.value = product
  form.value = {
    name: product.name,
    sku: product.sku,
    barcode: product.barcode ?? '',
    categoryId: product.categoryId ?? 'none',
    costPrice: product.costPrice ?? 0,
    sellingPrice: product.sellingPrice ?? 0,
    taxRate: product.taxRate ?? 0,
    status: product.status,
    image: product.image ?? '',
  }
  formErrors.value = {}
  dialogOpen.value = true
}

function clearError(field) {
  delete formErrors.value[field]
}

function applyErrors(data) {
  formErrors.value = {}
  if (Array.isArray(data?.errors)) {
    for (const err of data.errors) {
      if (err.path) formErrors.value[err.path] = err.message
    }
  }
}

async function save() {
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      sku: form.value.sku,
      barcode: form.value.barcode || null,
      categoryId: form.value.categoryId === 'none' ? null : form.value.categoryId,
      costPrice: toMoney(form.value.costPrice),
      sellingPrice: toMoney(form.value.sellingPrice),
      taxRate: toMoney(form.value.taxRate),
      status: form.value.status,
      image: form.value.image || null,
    }
    if (editing.value) {
      await productsApi.updateProduct(editing.value.id, payload)
      toast.success('Product updated')
    } else {
      await productsApi.createProduct(payload)
      toast.success('Product created')
    }
    dialogOpen.value = false
    await load()
  } catch (e) {
    applyErrors(e.response?.data)
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(product) {
  const next = product.status === 'active' ? 'inactive' : 'active'
  const previous = product.status
  product.status = next
  try {
    await productsApi.updateProduct(product.id, { status: next })
    toast.success('Product updated')
  } catch (e) {
    product.status = previous
    toast.error(e.response?.data?.message || 'Something went wrong')
  }
}

function openDelete(product) {
  deleteTarget.value = product
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await productsApi.removeProduct(deleteTarget.value.id)
    toast.success('Product deleted')
    deleteOpen.value = false
    await load()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    deleting.value = false
  }
}

let debounce
watch([search, categoryFilter, statusFilter], () => {
  clearTimeout(debounce)
  debounce = setTimeout(load, 300)
})

onMounted(() => {
  load()
  loadCategories()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Products</h1>
        <p class="text-sm text-muted-foreground">Manage your products and pricing.</p>
      </div>
      <Button @click="openCreate">
        <Plus class="size-4" />
        Add product
      </Button>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row">
      <div class="relative flex-1">
        <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input v-model="search" class="pl-8" placeholder="Search name, SKU, barcode…" />
      </div>
      <Select v-model="categoryFilter">
        <SelectTrigger class="w-full sm:w-48">
          <SelectValue placeholder="All categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All categories</SelectItem>
          <SelectItem v-for="c in categories" :key="c.id" :value="c.id">
            {{ c.name }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Select v-model="statusFilter">
        <SelectTrigger class="w-full sm:w-40">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="inactive">Inactive</SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="w-12"></TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Cost price</TableHead>
            <TableHead>Selling price</TableHead>
            <TableHead>Tax</TableHead>
            <TableHead>Status</TableHead>
            <TableHead class="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="loading">
            <TableRow v-for="i in 4" :key="i">
              <TableCell colspan="8">
                <Skeleton class="h-8 w-full" />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else-if="products.length === 0">
            <TableCell colspan="8" class="py-8 text-center text-muted-foreground">
              No products found.
            </TableCell>
          </TableRow>
          <TableRow v-for="product in products" v-else :key="product.id">
            <TableCell>
              <img
                v-if="product.image"
                :src="product.image"
                :alt="product.name"
                class="size-10 rounded object-cover"
              />
              <div
                v-else
                class="flex size-10 items-center justify-center rounded bg-muted text-muted-foreground"
              >
                <ImageIcon class="size-5" />
              </div>
            </TableCell>
            <TableCell>
              <div class="font-medium">{{ product.name }}</div>
              <div class="text-xs text-muted-foreground">
                SKU: {{ product.sku }}
                <span v-if="product.barcode"> · {{ product.barcode }}</span>
              </div>
            </TableCell>
            <TableCell class="text-muted-foreground">
              {{ product.category?.name ?? '—' }}
            </TableCell>
            <TableCell class="text-muted-foreground">{{ formatMoney(product.costPrice) }}</TableCell>
            <TableCell class="font-medium">{{ formatMoney(product.sellingPrice) }}</TableCell>
            <TableCell class="text-muted-foreground">{{ formatMoney(product.taxRate) }}%</TableCell>
            <TableCell>
              <div class="flex items-center gap-2">
                <Switch
                  :model-value="product.status === 'active'"
                  @update:model-value="toggleStatus(product)"
                />
                <span class="text-sm text-muted-foreground">
                  {{ product.status === 'active' ? 'Active' : 'Inactive' }}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm">
                    <MoreHorizontal class="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @select="openEdit(product)">Edit</DropdownMenuItem>
                  <DropdownMenuItem class="text-destructive" @select="openDelete(product)">
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <Dialog v-model:open="dialogOpen">
      <DialogContent class="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ editing ? 'Edit product' : 'Add product' }}</DialogTitle>
        </DialogHeader>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-2">
            <Label for="product-name">Name</Label>
            <Input
              id="product-name"
              v-model="form.name"
              placeholder="Product name"
              :class="formErrors.name ? 'border-destructive focus-visible:ring-destructive' : ''"
              @input="clearError('name')"
            />
            <p v-if="formErrors.name" class="text-sm text-destructive">{{ formErrors.name }}</p>
          </div>
          <div class="flex flex-col gap-2">
            <Label for="product-sku">SKU</Label>
            <Input
              id="product-sku"
              v-model="form.sku"
              placeholder="e.g. SKU-001"
              :class="formErrors.sku ? 'border-destructive focus-visible:ring-destructive' : ''"
              @input="clearError('sku')"
            />
            <p v-if="formErrors.sku" class="text-sm text-destructive">{{ formErrors.sku }}</p>
          </div>
          <div class="flex flex-col gap-2">
            <Label for="product-barcode">Barcode</Label>
            <Input
              id="product-barcode"
              v-model="form.barcode"
              placeholder="Barcode (optional)"
              :class="formErrors.barcode ? 'border-destructive focus-visible:ring-destructive' : ''"
              @input="clearError('barcode')"
            />
            <p v-if="formErrors.barcode" class="text-sm text-destructive">{{ formErrors.barcode }}</p>
          </div>
          <div class="flex flex-col gap-2">
            <Label>Category</Label>
            <Select v-model="form.categoryId">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No category</SelectItem>
                <SelectItem v-for="c in categories" :key="c.id" :value="c.id">
                  {{ c.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2">
            <Label for="product-cost">Cost price</Label>
            <Input
              id="product-cost"
              v-model.number="form.costPrice"
              type="number"
              step="0.01"
              min="0"
              :class="formErrors.costPrice ? 'border-destructive focus-visible:ring-destructive' : ''"
              @input="clearError('costPrice')"
            />
            <p v-if="formErrors.costPrice" class="text-sm text-destructive">
              {{ formErrors.costPrice }}
            </p>
          </div>
          <div class="flex flex-col gap-2">
            <Label for="product-price">Selling price</Label>
            <Input
              id="product-price"
              v-model.number="form.sellingPrice"
              type="number"
              step="0.01"
              min="0"
              :class="formErrors.sellingPrice ? 'border-destructive focus-visible:ring-destructive' : ''"
              @input="clearError('sellingPrice')"
            />
            <p v-if="formErrors.sellingPrice" class="text-sm text-destructive">
              {{ formErrors.sellingPrice }}
            </p>
          </div>
          <div class="flex flex-col gap-2">
            <Label for="product-tax">Tax rate (%)</Label>
            <Input
              id="product-tax"
              v-model.number="form.taxRate"
              type="number"
              step="0.01"
              min="0"
              :class="formErrors.taxRate ? 'border-destructive focus-visible:ring-destructive' : ''"
              @input="clearError('taxRate')"
            />
            <p v-if="formErrors.taxRate" class="text-sm text-destructive">
              {{ formErrors.taxRate }}
            </p>
          </div>
          <div class="flex flex-col gap-2">
            <Label>Status</Label>
            <Select v-model="form.status">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex flex-col gap-2 sm:col-span-2">
            <Label for="product-image">Image URL</Label>
            <Input id="product-image" v-model="form.image" placeholder="https://… (optional)" />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">Cancel</Button>
          <Button :disabled="saving" @click="save">
            {{ saving ? 'Saving…' : 'Save' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="`Delete product '${deleteTarget?.name}'?`"
      description="This action cannot be undone."
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>
