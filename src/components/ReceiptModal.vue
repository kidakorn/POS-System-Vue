<script setup>
import { Printer } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const props = defineProps({
  open: { type: Boolean, default: false },
  sale: { type: Object, default: null },
})

const emit = defineEmits(['update:open'])

function money(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

function dateTime(value) {
  return value ? new Date(value).toLocaleString() : ''
}

function printReceipt() {
  window.print()
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-md">
      <div class="receipt-printable">
        <DialogHeader>
          <DialogTitle>Receipt</DialogTitle>
          <DialogDescription v-if="sale">
            {{ sale.saleNumber }} — {{ dateTime(sale.createdAt) }}
          </DialogDescription>
        </DialogHeader>

        <div v-if="sale" class="flex flex-col gap-4 text-sm">
          <div class="flex flex-col gap-1 text-muted-foreground">
            <span>Branch: {{ sale.branchName }}</span>
            <span>Cashier: {{ sale.cashier }}</span>
          </div>

          <div class="rounded-md border">
            <div
              v-for="item in sale.items"
              :key="item.productId"
              class="flex items-center justify-between border-b px-3 py-2 last:border-b-0"
            >
              <div>
                <div class="font-medium">{{ item.productName }}</div>
                <div class="text-xs text-muted-foreground">
                  {{ item.quantity }} × {{ money(item.price) }}
                </div>
              </div>
              <span class="font-medium">{{ money(item.total) }}</span>
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <div class="flex justify-between">
              <span class="text-muted-foreground">Subtotal</span>
              <span>{{ money(sale.subtotal) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">Tax</span>
              <span>{{ money(sale.taxTotal) }}</span>
            </div>
            <div class="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span>{{ money(sale.total) }}</span>
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <div class="text-muted-foreground">Payments</div>
            <div v-for="(p, index) in sale.payments" :key="index" class="flex justify-between">
              <span>{{ p.paymentMethodName }}</span>
              <span>{{ money(p.amount) }}</span>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="emit('update:open', false)">Close</Button>
        <Button @click="printReceipt">
          <Printer class="size-4" />
          Print
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
