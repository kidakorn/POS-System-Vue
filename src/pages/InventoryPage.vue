<script setup>
import { onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { ArrowRightLeft, MoreHorizontal, PackagePlus, Search, Trash2 } from '@lucide/vue'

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
import * as inventoryApi from '@/services/inventory'
import * as productsApi from '@/services/products'
import * as stockTransfersApi from '@/services/stock-transfers'

const view = ref('balance')

const loading = ref(true)
const inventories = ref([])
const search = ref('')
const branchFilter = ref('all')

const mvtLoading = ref(true)
const movements = ref([])
const mvtBranchFilter = ref('all')
const mvtTypeFilter = ref('all')

const branches = ref([])
const products = ref([])

const dialogOpen = ref(false)
const saving = ref(false)
const form = ref({ branchId: '', productId: '', type: 'stock_in', quantity: 1, note: '' })
const formErrors = ref({})

const TYPE_LABELS = {
  stock_in: 'Stock in',
  stock_out: 'Stock out',
  adjustment: 'Adjustment',
}

function typeLabel(type) {
  return TYPE_LABELS[type] || type
}

function typeVariant(type) {
  if (type === 'stock_out') return 'destructive'
  if (type === 'stock_in') return 'secondary'
  return 'outline'
}

function formatDelta(quantity) {
  return quantity > 0 ? `+${quantity}` : `${quantity}`
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—'
}

async function loadOptions() {
  const [branchList, productList] = await Promise.all([
    branchesApi.listBranches(),
    productsApi.listProducts(),
  ])
  branches.value = branchList
  products.value = productList
}

async function loadBalance() {
  loading.value = true
  try {
    inventories.value = await inventoryApi.listInventory({
      search: search.value || undefined,
      branchId: branchFilter.value === 'all' ? undefined : branchFilter.value,
    })
  } finally {
    loading.value = false
  }
}

async function loadMovements() {
  mvtLoading.value = true
  try {
    movements.value = await inventoryApi.listMovements({
      branchId: mvtBranchFilter.value === 'all' ? undefined : mvtBranchFilter.value,
      type: mvtTypeFilter.value === 'all' ? undefined : mvtTypeFilter.value,
    })
  } finally {
    mvtLoading.value = false
  }
}

function openAdjust(inventory) {
  form.value = {
    branchId: inventory?.branchId ?? branches.value[0]?.id ?? '',
    productId: inventory?.productId ?? '',
    type: 'stock_in',
    quantity: 1,
    note: '',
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
      branchId: form.value.branchId,
      productId: form.value.productId,
      type: form.value.type,
      quantity: form.value.quantity,
      note: form.value.note || null,
    }
    await inventoryApi.createMovement(payload)
    toast.success('Stock updated')
    dialogOpen.value = false
    await Promise.all([loadBalance(), loadMovements()])
  } catch (e) {
    applyErrors(e.response?.data)
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

const trLoading = ref(true)
const transfers = ref([])
const transferOpen = ref(false)
const transferSaving = ref(false)
const transferForm = ref({ fromBranchId: '', toBranchId: '', note: '', items: [] })
const newTransferItem = ref({ productId: '', quantity: 1 })

async function loadTransfers() {
  trLoading.value = true
  try {
    transfers.value = await stockTransfersApi.listStockTransfers()
  } finally {
    trLoading.value = false
  }
}

function openTransfer() {
  transferForm.value = { fromBranchId: '', toBranchId: '', note: '', items: [] }
  newTransferItem.value = { productId: '', quantity: 1 }
  transferOpen.value = true
}

function addTransferItem() {
  if (!newTransferItem.value.productId) return
  transferForm.value.items.push({
    productId: newTransferItem.value.productId,
    quantity: newTransferItem.value.quantity,
  })
  newTransferItem.value = { productId: '', quantity: 1 }
}

function removeTransferItem(index) {
  transferForm.value.items.splice(index, 1)
}

function transferProductName(id) {
  return products.value.find((p) => p.id === id)?.name ?? ''
}

async function saveTransfer() {
  transferSaving.value = true
  try {
    await stockTransfersApi.createStockTransfer({
      fromBranchId: transferForm.value.fromBranchId,
      toBranchId: transferForm.value.toBranchId,
      note: transferForm.value.note || null,
      items: transferForm.value.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    })
    toast.success('Stock transferred')
    transferOpen.value = false
    await Promise.all([loadBalance(), loadMovements(), loadTransfers()])
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    transferSaving.value = false
  }
}

let debounce
watch([search, branchFilter], () => {
  clearTimeout(debounce)
  debounce = setTimeout(loadBalance, 300)
})

watch([mvtBranchFilter, mvtTypeFilter], () => {
  loadMovements()
})

onMounted(() => {
  loadOptions()
  loadBalance()
  loadMovements()
  loadTransfers()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Inventory</h1>
        <p class="text-sm text-muted-foreground">Track stock levels and movements by branch.</p>
      </div>
      <div class="flex gap-2">
        <Button variant="outline" @click="openTransfer()">
          <ArrowRightLeft class="size-4" />
          Transfer stock
        </Button>
        <Button @click="openAdjust()">
          <PackagePlus class="size-4" />
          Adjust stock
        </Button>
      </div>
    </div>

    <div class="flex flex-col gap-4">
      <div class="inline-flex w-fit items-center gap-1 rounded-md border p-1">
        <Button
          size="sm"
          variant="ghost"
          :class="view === 'balance' ? 'bg-muted' : ''"
          @click="view = 'balance'"
        >
          Stock balance
        </Button>
        <Button
          size="sm"
          variant="ghost"
          :class="view === 'movements' ? 'bg-muted' : ''"
          @click="view = 'movements'"
        >
          Movements
        </Button>
        <Button
          size="sm"
          variant="ghost"
          :class="view === 'transfers' ? 'bg-muted' : ''"
          @click="view = 'transfers'"
        >
          Transfers
        </Button>
      </div>

      <template v-if="view === 'balance'">
        <div class="flex flex-col gap-3 sm:flex-row">
          <div class="relative flex-1">
            <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input v-model="search" class="pl-8" placeholder="Search name, SKU, barcode…" />
          </div>
          <Select v-model="branchFilter">
            <SelectTrigger class="w-full sm:w-48">
              <SelectValue placeholder="All branches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All branches</SelectItem>
              <SelectItem v-for="b in branches" :key="b.id" :value="b.id">
                {{ b.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead class="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <template v-if="loading">
                <TableRow v-for="i in 4" :key="i">
                  <TableCell colspan="5">
                    <Skeleton class="h-8 w-full" />
                  </TableCell>
                </TableRow>
              </template>
              <TableRow v-else-if="inventories.length === 0">
                <TableCell colspan="5" class="py-8 text-center text-muted-foreground">
                  No stock records found.
                </TableCell>
              </TableRow>
              <TableRow v-for="inv in inventories" v-else :key="inv.id">
                <TableCell>
                  <div class="font-medium">{{ inv.productName }}</div>
                  <div class="text-xs text-muted-foreground">SKU: {{ inv.sku }}</div>
                </TableCell>
                <TableCell class="text-muted-foreground">{{ inv.branchName }}</TableCell>
                <TableCell>
                  <Badge :variant="inv.quantity <= 0 ? 'destructive' : 'secondary'">
                    {{ inv.quantity }}
                  </Badge>
                </TableCell>
                <TableCell class="text-muted-foreground">{{ formatDate(inv.updatedAt) }}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger as-child>
                      <Button variant="ghost" size="icon-sm">
                        <MoreHorizontal class="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem @select="openAdjust(inv)">Adjust stock</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </template>

      <template v-else-if="view === 'movements'">
        <div class="flex flex-col gap-3 sm:flex-row">
          <Select v-model="mvtBranchFilter">
            <SelectTrigger class="w-full sm:w-48">
              <SelectValue placeholder="All branches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All branches</SelectItem>
              <SelectItem v-for="b in branches" :key="b.id" :value="b.id">
                {{ b.name }}
              </SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="mvtTypeFilter">
            <SelectTrigger class="w-full sm:w-48">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="stock_in">Stock in</SelectItem>
              <SelectItem value="stock_out">Stock out</SelectItem>
              <SelectItem value="adjustment">Adjustment</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <template v-if="mvtLoading">
                <TableRow v-for="i in 4" :key="i">
                  <TableCell colspan="7">
                    <Skeleton class="h-8 w-full" />
                  </TableCell>
                </TableRow>
              </template>
              <TableRow v-else-if="movements.length === 0">
                <TableCell colspan="7" class="py-8 text-center text-muted-foreground">
                  No movements found.
                </TableCell>
              </TableRow>
              <TableRow v-for="m in movements" v-else :key="m.id">
                <TableCell class="text-muted-foreground">{{ formatDate(m.createdAt) }}</TableCell>
                <TableCell>
                  <div class="font-medium">{{ m.productName }}</div>
                  <div v-if="m.note" class="text-xs text-muted-foreground">{{ m.note }}</div>
                </TableCell>
                <TableCell class="text-muted-foreground">{{ m.branchName }}</TableCell>
                <TableCell>
                  <Badge :variant="typeVariant(m.type)">{{ typeLabel(m.type) }}</Badge>
                </TableCell>
                <TableCell
                  :class="
                    m.quantity > 0
                      ? 'font-medium text-emerald-600'
                      : m.quantity < 0
                        ? 'font-medium text-destructive'
                        : 'text-muted-foreground'
                  "
                >
                  {{ formatDelta(m.quantity) }}
                </TableCell>
                <TableCell class="text-muted-foreground">{{ m.balanceAfter }}</TableCell>
                <TableCell class="text-muted-foreground">{{ m.performedBy }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </template>

      <template v-else>
        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <template v-if="trLoading">
                <TableRow v-for="i in 3" :key="i">
                  <TableCell colspan="5">
                    <Skeleton class="h-8 w-full" />
                  </TableCell>
                </TableRow>
              </template>
              <TableRow v-else-if="transfers.length === 0">
                <TableCell colspan="5" class="py-8 text-center text-muted-foreground">
                  No transfers found.
                </TableCell>
              </TableRow>
              <TableRow v-for="t in transfers" v-else :key="t.id">
                <TableCell class="text-muted-foreground">{{ formatDate(t.createdAt) }}</TableCell>
                <TableCell class="text-muted-foreground">{{ t.fromBranchName }}</TableCell>
                <TableCell class="text-muted-foreground">{{ t.toBranchName }}</TableCell>
                <TableCell class="text-sm">
                  <template v-for="(item, i) in t.items" :key="item.productId">
                    {{ item.productName }} ({{ item.quantity }})<span v-if="i < t.items.length - 1">, </span>
                  </template>
                </TableCell>
                <TableCell class="text-muted-foreground">{{ t.performedBy }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </template>
    </div>

    <Dialog v-model:open="dialogOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust stock</DialogTitle>
        </DialogHeader>

        <div class="flex flex-col gap-4">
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
            <p v-if="formErrors.branchId" class="text-sm text-destructive">
              {{ formErrors.branchId }}
            </p>
          </div>

          <div class="flex flex-col gap-2">
            <Label>Product</Label>
            <Select v-model="form.productId">
              <SelectTrigger>
                <SelectValue placeholder="Select product" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="p in products" :key="p.id" :value="p.id">
                  {{ p.name }} ({{ p.sku }})
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="formErrors.productId" class="text-sm text-destructive">
              {{ formErrors.productId }}
            </p>
          </div>

          <div class="flex flex-col gap-2">
            <Label>Type</Label>
            <Select v-model="form.type">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stock_in">Stock in</SelectItem>
                <SelectItem value="stock_out">Stock out</SelectItem>
                <SelectItem value="adjustment">Adjustment</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex flex-col gap-2">
            <Label for="quantity">
              {{ form.type === 'adjustment' ? 'New quantity' : 'Quantity' }}
            </Label>
            <Input
              id="quantity"
              v-model.number="form.quantity"
              type="number"
              min="0"
              step="1"
              :class="formErrors.quantity ? 'border-destructive focus-visible:ring-destructive' : ''"
              @input="clearError('quantity')"
            />
            <p v-if="formErrors.quantity" class="text-sm text-destructive">
              {{ formErrors.quantity }}
            </p>
          </div>

          <div class="flex flex-col gap-2">
            <Label for="note">Note</Label>
            <Input id="note" v-model="form.note" placeholder="Note (optional)" />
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

    <Dialog v-model:open="transferOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Transfer stock</DialogTitle>
        </DialogHeader>

        <div class="flex flex-col gap-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="flex flex-col gap-2">
              <Label>From branch</Label>
              <Select v-model="transferForm.fromBranchId">
                <SelectTrigger>
                  <SelectValue placeholder="From" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="b in branches" :key="b.id" :value="b.id">
                    {{ b.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="flex flex-col gap-2">
              <Label>To branch</Label>
              <Select v-model="transferForm.toBranchId">
                <SelectTrigger>
                  <SelectValue placeholder="To" />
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
            <div v-if="transferForm.items.length" class="flex flex-col gap-2">
              <div
                v-for="(item, index) in transferForm.items"
                :key="index"
                class="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
              >
                <span class="flex-1">{{ transferProductName(item.productId) }}</span>
                <span class="text-muted-foreground">{{ item.quantity }}</span>
                <Button variant="ghost" size="icon-sm" @click="removeTransferItem(index)">
                  <Trash2 class="size-4" />
                </Button>
              </div>
            </div>
            <div class="flex gap-2">
              <Select v-model="newTransferItem.productId" class="flex-1">
                <SelectTrigger>
                  <SelectValue placeholder="Product" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="p in products" :key="p.id" :value="p.id">
                    {{ p.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Input v-model.number="newTransferItem.quantity" type="number" min="1" class="w-20" />
              <Button variant="outline" @click="addTransferItem">Add</Button>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <Label for="transfer-note">Note</Label>
            <Input id="transfer-note" v-model="transferForm.note" placeholder="Note (optional)" />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="transferOpen = false">Cancel</Button>
          <Button
            :disabled="
              transferSaving ||
              !transferForm.fromBranchId ||
              !transferForm.toBranchId ||
              transferForm.items.length === 0
            "
            @click="saveTransfer"
          >
            {{ transferSaving ? 'Transferring…' : 'Transfer' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
