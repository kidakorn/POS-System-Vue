<script setup>
import { computed, onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import { MoreHorizontal, Plus, Trash2 } from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import * as branchesApi from '@/services/branches'
import * as productsApi from '@/services/products'
import * as purchaseOrdersApi from '@/services/purchase-orders'
import * as suppliersApi from '@/services/suppliers'

const loading = ref(true)
const orders = ref([])
const suppliers = ref([])
const branches = ref([])
const products = ref([])

const dialogOpen = ref(false)
const saving = ref(false)
const form = ref({ supplierId: '', branchId: '', note: '', items: [] })
const newItem = ref({ productId: '', quantity: 1, costPrice: 0 })

const STATUS_LABELS = { pending: 'Pending', received: 'Received', cancelled: 'Cancelled' }

function money(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

function statusVariant(status) {
  if (status === 'received') return 'default'
  if (status === 'cancelled') return 'destructive'
  return 'outline'
}

const formTotal = computed(() =>
  form.value.items.reduce((s, i) => s + i.quantity * Number(i.costPrice || 0), 0),
)

async function loadOrders() {
  loading.value = true
  try {
    orders.value = await purchaseOrdersApi.listPurchaseOrders()
  } finally {
    loading.value = false
  }
}

async function loadOptions() {
  const [supplierList, branchList, productList] = await Promise.all([
    suppliersApi.listSuppliers(),
    branchesApi.listBranches(),
    productsApi.listProducts(),
  ])
  suppliers.value = supplierList
  branches.value = branchList
  products.value = productList
}

function openCreate() {
  form.value = { supplierId: '', branchId: '', note: '', items: [] }
  newItem.value = { productId: '', quantity: 1, costPrice: 0 }
  dialogOpen.value = true
}

function addItem() {
  if (!newItem.value.productId) return
  form.value.items.push({
    productId: newItem.value.productId,
    quantity: newItem.value.quantity,
    costPrice: Number(newItem.value.costPrice) || 0,
  })
  newItem.value = { productId: '', quantity: 1, costPrice: 0 }
}

function removeItem(index) {
  form.value.items.splice(index, 1)
}

function productName(id) {
  return products.value.find((p) => p.id === id)?.name ?? ''
}

async function save() {
  saving.value = true
  try {
    await purchaseOrdersApi.createPurchaseOrder({
      supplierId: form.value.supplierId,
      branchId: form.value.branchId,
      note: form.value.note || null,
      items: form.value.items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        costPrice: i.costPrice,
      })),
    })
    toast.success('Purchase order created')
    dialogOpen.value = false
    await loadOrders()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

async function receive(order) {
  try {
    await purchaseOrdersApi.receivePurchaseOrder(order.id)
    toast.success('Purchase order received')
    await loadOrders()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  }
}

onMounted(() => {
  loadOrders()
  loadOptions()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Purchase Orders</h1>
        <p class="text-sm text-muted-foreground">Create purchase orders and receive stock.</p>
      </div>
      <Button @click="openCreate">
        <Plus class="size-4" />
        New order
      </Button>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>PO Number</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Branch</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead class="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="loading">
            <TableRow v-for="i in 3" :key="i">
              <TableCell colspan="7">
                <Skeleton class="h-6 w-full" />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else-if="orders.length === 0">
            <TableCell colspan="7" class="py-8 text-center text-muted-foreground">
              No purchase orders found.
            </TableCell>
          </TableRow>
          <TableRow v-for="order in orders" v-else :key="order.id">
            <TableCell class="font-medium">{{ order.poNumber }}</TableCell>
            <TableCell class="text-muted-foreground">{{ order.supplierName }}</TableCell>
            <TableCell class="text-muted-foreground">{{ order.branchName }}</TableCell>
            <TableCell class="text-muted-foreground">
              {{ order.items.reduce((s, i) => s + i.quantity, 0) }}
            </TableCell>
            <TableCell class="font-medium">{{ money(order.total) }}</TableCell>
            <TableCell>
              <Badge :variant="statusVariant(order.status)">
                {{ STATUS_LABELS[order.status] || order.status }}
              </Badge>
            </TableCell>
            <TableCell>
              <DropdownMenu v-if="order.status === 'pending'">
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm">
                    <MoreHorizontal class="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @select="receive(order)">Receive</DropdownMenuItem>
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
          <DialogTitle>New purchase order</DialogTitle>
        </DialogHeader>

        <div class="flex flex-col gap-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="flex flex-col gap-2">
              <Label>Supplier</Label>
              <Select v-model="form.supplierId">
                <SelectTrigger>
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="s in suppliers" :key="s.id" :value="s.id">
                    {{ s.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="flex flex-col gap-2">
              <Label>Branch</Label>
              <Select v-model="form.branchId">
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
          </div>

          <div class="flex flex-col gap-2">
            <Label>Items</Label>
            <div v-if="form.items.length" class="flex flex-col gap-2">
              <div
                v-for="(item, index) in form.items"
                :key="index"
                class="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
              >
                <span class="flex-1">{{ productName(item.productId) }}</span>
                <span class="text-muted-foreground">{{ item.quantity }} × {{ money(item.costPrice) }}</span>
                <Button variant="ghost" size="icon-sm" @click="removeItem(index)">
                  <Trash2 class="size-4" />
                </Button>
              </div>
            </div>

            <div class="flex gap-2">
              <Select v-model="newItem.productId" class="flex-1">
                <SelectTrigger>
                  <SelectValue placeholder="Product" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="p in products" :key="p.id" :value="p.id">
                    {{ p.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Input v-model.number="newItem.quantity" type="number" min="1" class="w-16" />
              <Input v-model.number="newItem.costPrice" type="number" min="0" step="0.01" class="w-24" placeholder="Cost" />
              <Button variant="outline" @click="addItem">
                <Plus class="size-4" />
                Add
              </Button>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <Label for="po-note">Note</Label>
            <Input id="po-note" v-model="form.note" placeholder="Note (optional)" />
          </div>

          <div class="flex items-center justify-between text-sm">
            <span class="text-muted-foreground">Total</span>
            <span class="font-semibold">{{ money(formTotal) }}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogOpen = false">Cancel</Button>
          <Button
            :disabled="saving || !form.supplierId || !form.branchId || form.items.length === 0"
            @click="save"
          >
            {{ saving ? 'Saving…' : 'Create order' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
