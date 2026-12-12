<script setup>
import { onMounted, ref } from 'vue'
import { Banknote, PackageX, ReceiptText, TrendingUp, Trophy } from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import * as reportsApi from '@/services/reports'

const loading = ref(true)
const data = ref(null)

function money(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—'
}

async function load() {
  loading.value = true
  try {
    data.value = await reportsApi.getDashboard()
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p class="text-sm text-muted-foreground">Business overview at a glance.</p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Total Sales</CardTitle>
          <Banknote class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <Skeleton v-if="loading" class="h-7 w-24" />
          <div v-else class="text-2xl font-bold">{{ money(data?.totalSales) }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Transactions</CardTitle>
          <ReceiptText class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <Skeleton v-if="loading" class="h-7 w-16" />
          <div v-else class="text-2xl font-bold">{{ data?.totalTransactions ?? 0 }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Avg. Transaction</CardTitle>
          <TrendingUp class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <Skeleton v-if="loading" class="h-7 w-24" />
          <div v-else class="text-2xl font-bold">{{ money(data?.avgTransaction) }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">Sales Today</CardTitle>
          <TrendingUp class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <Skeleton v-if="loading" class="h-7 w-24" />
          <div v-else class="text-2xl font-bold">{{ money(data?.salesToday) }}</div>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle class="text-sm font-medium">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex flex-col gap-2">
            <Skeleton v-for="i in 4" :key="i" class="h-6 w-full" />
          </div>
          <div v-else-if="!data?.recentTransactions?.length" class="text-sm text-muted-foreground">
            No sales yet.
          </div>
          <div v-else class="flex flex-col gap-2">
            <div
              v-for="sale in data.recentTransactions"
              :key="sale.id"
              class="flex items-center justify-between text-sm"
            >
              <div>
                <span class="font-medium">{{ sale.saleNumber }}</span>
                <span class="text-muted-foreground"> · {{ sale.branchName }} · {{ formatDate(sale.createdAt) }}</span>
              </div>
              <span class="font-medium">{{ money(sale.total) }}</span>
            </div>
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
          <div v-else-if="!data?.salesByBranch?.length" class="text-sm text-muted-foreground">
            No sales yet.
          </div>
          <div v-else class="flex flex-col gap-2">
            <div
              v-for="branch in data.salesByBranch"
              :key="branch.branchName"
              class="flex items-center justify-between text-sm"
            >
              <span>{{ branch.branchName }}</span>
              <span class="font-medium">{{ money(branch.total) }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2 text-sm font-medium">
            <Trophy class="size-4 text-muted-foreground" />
            Top Products
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex flex-col gap-2">
            <Skeleton v-for="i in 3" :key="i" class="h-6 w-full" />
          </div>
          <div v-else-if="!data?.topProducts?.length" class="text-sm text-muted-foreground">
            No products sold yet.
          </div>
          <div v-else class="flex flex-col gap-2">
            <div
              v-for="product in data.topProducts"
              :key="product.productName"
              class="flex items-center justify-between text-sm"
            >
              <span>{{ product.productName }}</span>
              <Badge variant="secondary">{{ product.quantity }}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2 text-sm font-medium">
            <PackageX class="size-4 text-muted-foreground" />
            Low Stock
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex flex-col gap-2">
            <Skeleton v-for="i in 3" :key="i" class="h-6 w-full" />
          </div>
          <div v-else-if="!data?.lowStock?.length" class="text-sm text-muted-foreground">
            All products are in stock.
          </div>
          <div v-else class="flex flex-col gap-2">
            <div
              v-for="product in data.lowStock"
              :key="product.productName"
              class="flex items-center justify-between text-sm"
            >
              <span>{{ product.productName }}</span>
              <Badge variant="destructive">{{ product.quantity }}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
