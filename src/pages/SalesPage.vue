<script setup>
import { onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { MoreHorizontal, Search } from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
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
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ReceiptModal from '@/components/ReceiptModal.vue'
import ReceiptPrint from '@/components/ReceiptPrint.vue'
import * as branchesApi from '@/services/branches'
import * as salesApi from '@/services/sales'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const loading = ref(true)
const sales = ref([])
const branches = ref([])

const search = ref('')
const branchFilter = ref('all')
const statusFilter = ref('all')

const viewSale = ref(null)
const viewOpen = ref(false)

const confirmOpen = ref(false)
const confirmAction = ref(null)
const confirmTarget = ref(null)
const processing = ref(false)

const STATUS_LABELS = { completed: 'Completed', cancelled: 'Cancelled', refunded: 'Refunded' }

function money(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : ''
}

function statusLabel(status) {
  return STATUS_LABELS[status] || status
}

function statusVariant(status) {
  if (status === 'cancelled') return 'destructive'
  if (status === 'refunded') return 'outline'
  return 'secondary'
}

async function loadSales() {
  loading.value = true
  try {
    sales.value = await salesApi.listSales({
      search: search.value || undefined,
      branchId: branchFilter.value === 'all' ? undefined : branchFilter.value,
      status: statusFilter.value === 'all' ? undefined : statusFilter.value,
    })
  } finally {
    loading.value = false
  }
}

async function loadBranches() {
  branches.value = await branchesApi.listBranches()
}

async function openView(sale) {
  try {
    viewSale.value = await salesApi.getSale(sale.id)
    viewOpen.value = true
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  }
}

function askCancel(sale) {
  confirmAction.value = 'cancel'
  confirmTarget.value = sale
  confirmOpen.value = true
}

function askReturn(sale) {
  confirmAction.value = 'return'
  confirmTarget.value = sale
  confirmOpen.value = true
}

async function doConfirm() {
  if (!confirmTarget.value) return
  processing.value = true
  try {
    if (confirmAction.value === 'cancel') {
      await salesApi.cancelSale(confirmTarget.value.id)
      toast.success('Sale cancelled')
    } else {
      await salesApi.returnSale(confirmTarget.value.id, {})
      toast.success('Sale refunded')
    }
    confirmOpen.value = false
    await loadSales()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    processing.value = false
  }
}

let debounce
watch([search, branchFilter, statusFilter], () => {
  clearTimeout(debounce)
  debounce = setTimeout(loadSales, 300)
})

onMounted(() => {
  loadSales()
  loadBranches()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">Sales</h1>
      <p class="text-sm text-muted-foreground">View sales history, reprint receipts, and process returns.</p>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row">
      <div class="relative flex-1">
        <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input v-model="search" class="pl-8" placeholder="Search receipt number…" />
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
      <Select v-model="statusFilter">
        <SelectTrigger class="w-full sm:w-44">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
          <SelectItem value="refunded">Refunded</SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Receipt No</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Branch</TableHead>
            <TableHead>Cashier</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead class="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="loading">
            <TableRow v-for="i in 5" :key="i">
              <TableCell colspan="8">
                <Skeleton class="h-8 w-full" />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else-if="sales.length === 0">
            <TableCell colspan="8" class="py-8 text-center text-muted-foreground">
              No sales found.
            </TableCell>
          </TableRow>
          <TableRow v-for="sale in sales" v-else :key="sale.id">
            <TableCell class="font-medium">{{ sale.saleNumber }}</TableCell>
            <TableCell class="text-muted-foreground">{{ formatDate(sale.createdAt) }}</TableCell>
            <TableCell class="text-muted-foreground">{{ sale.branchName }}</TableCell>
            <TableCell class="text-muted-foreground">{{ sale.cashier }}</TableCell>
            <TableCell class="text-muted-foreground">{{ sale.itemCount }}</TableCell>
            <TableCell class="font-medium">{{ money(sale.total) }}</TableCell>
            <TableCell>
              <Badge :variant="statusVariant(sale.status)">{{ statusLabel(sale.status) }}</Badge>
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm">
                    <MoreHorizontal class="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @select="openView(sale)">View / Reprint</DropdownMenuItem>
                  <DropdownMenuItem
                    v-if="sale.status === 'completed' && auth.hasPermission('sale.cancel')"
                    @select="askCancel(sale)"
                  >
                    Cancel sale
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    v-if="sale.status === 'completed' && auth.hasPermission('sale.refund')"
                    class="text-destructive"
                    @select="askReturn(sale)"
                  >
                    Return / Refund
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <ReceiptModal v-model:open="viewOpen" :sale="viewSale" />
    <ReceiptPrint :sale="viewSale" />

    <ConfirmDialog
      v-model:open="confirmOpen"
      :title="confirmTarget
        ? `${confirmAction === 'cancel' ? 'Cancel' : 'Return'} sale ${confirmTarget.saleNumber}?`
        : ''"
      :description="confirmAction === 'cancel'
        ? 'This will void the sale and return the stock.'
        : 'This will refund the full amount and return the stock.'"
      :confirm-text="confirmAction === 'cancel' ? 'Cancel sale' : 'Refund'"
      :loading="processing"
      @confirm="doConfirm"
    />
  </div>
</template>
