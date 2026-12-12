<script setup>
defineProps({
  sale: { type: Object, default: null },
})

function money(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

function formatDateTime(value) {
  return value ? new Date(value).toLocaleString() : ''
}
</script>

<template>
  <Teleport to="body">
    <div v-if="sale" class="receipt-print">
      <div class="text-center font-semibold">POS System</div>
      <div class="text-center">Receipt No: {{ sale.saleNumber }}</div>
      <div class="text-center text-xs">{{ formatDateTime(sale.createdAt) }}</div>
      <div class="my-2 border-t border-dashed border-black"></div>
      <div>Branch: {{ sale.branchName }}</div>
      <div>Cashier: {{ sale.cashier }}</div>
      <div class="my-2 border-t border-dashed border-black"></div>
      <div v-for="item in sale.items" :key="item.productId" class="mb-1">
        <div>{{ item.productName }}</div>
        <div class="flex justify-between text-xs">
          <span>{{ item.quantity }} x {{ money(item.price) }}</span>
          <span>{{ money(item.total) }}</span>
        </div>
      </div>
      <div class="my-2 border-t border-dashed border-black"></div>
      <div class="flex justify-between">
        <span>Subtotal</span>
        <span>{{ money(sale.subtotal) }}</span>
      </div>
      <div class="flex justify-between">
        <span>Tax</span>
        <span>{{ money(sale.taxTotal) }}</span>
      </div>
      <div class="flex justify-between font-semibold">
        <span>Total</span>
        <span>{{ money(sale.total) }}</span>
      </div>
      <div class="my-2 border-t border-dashed border-black"></div>
      <div v-for="(p, index) in sale.payments" :key="index" class="flex justify-between">
        <span>{{ p.paymentMethodName }}</span>
        <span>{{ money(p.amount) }}</span>
      </div>
    </div>
  </Teleport>
</template>
