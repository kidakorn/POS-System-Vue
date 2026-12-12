<script setup>
import { onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Banknote, ReceiptText, TrendingUp } from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import * as reportsApi from '@/services/reports'

const loading = ref(true)
const report = ref(null)
const branches = ref([])

const from = ref('')
const to = ref('')
const branchFilter = ref('all')

function money(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

async function loadReport() {
  loading.value = true
  try {
    report.value = await reportsApi.getSalesReport({
      from: from.value || undefined,
      to: to.value || undefined,
      branchId: branchFilter.value === 'all' ? undefined : branchFilter.value,
    })
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    loading.value = false
  }
}

async function loadBranches() {
  branches.value = await branchesApi.listBranches()
}

watch([from, to, branchFilter], () => {
  loadReport()
})

onMounted(() => {
  loadReport()
  loadBranches()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">Reports</h1>
      <p class="text-sm text-muted-foreground">Sales reports by date and branch.</p>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div class="flex flex-col gap-2">
        <Label for="from">From</Label>
        <Input id="from" v-model="from" type="date" class="w-full sm:w-44" />
      </div>
      <div class="flex flex-col gap-2">
        <Label for="to">To</Label>
        <Input id="to" v-model="to" type="date" class="w-full sm:w-44" />
      </div>
      <div class="flex flex-col gap-2">
        <Label>Branch</Label>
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
      <Button variant="outline" @click="loadReport">Refresh</Button>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Sales</CardTitle>
          <Banknote class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <Skeleton v-if="loading" class="h-7 w-24" />
          <div v-else class="text-2xl font-bold">{{ money(report?.total) }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Transactions</CardTitle>
          <ReceiptText class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <Skeleton v-if="loading" class="h-7 w-16" />
          <div v-else class="text-2xl font-bold">{{ report?.count ?? 0 }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Avg. Transaction</CardTitle>
          <TrendingUp class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <Skeleton v-if="loading" class="h-7 w-24" />
          <div v-else class="text-2xl font-bold">{{ money(report?.avg) }}</div>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle class="text-sm font-medium">Sales by Day</CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex flex-col gap-2">
            <Skeleton v-for="i in 4" :key="i" class="h-6 w-full" />
          </div>
          <div v-else-if="!report?.byDay?.length" class="text-sm text-muted-foreground">
            No sales in this period.
          </div>
          <div v-else class="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead class="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="day in report.byDay" :key="day.date">
                  <TableCell>{{ day.date }}</TableCell>
                  <TableCell class="text-right font-medium">{{ money(day.total) }}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="text-sm font-medium">Sales by Branch</CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex flex-col gap-2">
            <Skeleton v-for="i in 3" :key="i" class="h-6 w-full" />
          </div>
          <div v-else-if="!report?.byBranch?.length" class="text-sm text-muted-foreground">
            No sales in this period.
          </div>
          <div v-else class="flex flex-col gap-2">
            <div
              v-for="branch in report.byBranch"
              :key="branch.branchName"
              class="flex items-center justify-between text-sm"
            >
              <span>{{ branch.branchName }}</span>
              <span class="font-medium">{{ money(branch.total) }}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle class="text-sm font-medium">Top Products</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex flex-col gap-2">
          <Skeleton v-for="i in 3" :key="i" class="h-6 w-full" />
        </div>
        <div v-else-if="!report?.topProducts?.length" class="text-sm text-muted-foreground">
          No products sold in this period.
        </div>
        <div v-else class="flex flex-wrap gap-2">
          <div
            v-for="product in report.topProducts"
            :key="product.productName"
            class="flex items-center gap-2 rounded-md border px-3 py-2 text-sm"
          >
            <span>{{ product.productName }}</span>
            <Badge variant="secondary">{{ product.quantity }}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
