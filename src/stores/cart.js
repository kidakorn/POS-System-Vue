import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

function round2(value) {
  return Math.round(value * 100) / 100
}

export const useCartStore = defineStore('cart', () => {
  const items = ref([])

  function findIndex(productId) {
    return items.value.findIndex((item) => item.productId === productId)
  }

  function addProduct(product) {
    const idx = findIndex(product.id)
    if (idx === -1) {
      items.value.push({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        price: Number(product.sellingPrice),
        taxRate: Number(product.taxRate),
        quantity: 1,
      })
    } else {
      items.value[idx].quantity += 1
    }
  }

  function increment(productId) {
    const idx = findIndex(productId)
    if (idx !== -1) items.value[idx].quantity += 1
  }

  function decrement(productId) {
    const idx = findIndex(productId)
    if (idx === -1) return
    if (items.value[idx].quantity <= 1) {
      items.value.splice(idx, 1)
    } else {
      items.value[idx].quantity -= 1
    }
  }

  function setQuantity(productId, quantity) {
    const idx = findIndex(productId)
    if (idx === -1) return
    if (quantity <= 0) {
      items.value.splice(idx, 1)
    } else {
      items.value[idx].quantity = quantity
    }
  }

  function removeItem(productId) {
    const idx = findIndex(productId)
    if (idx !== -1) items.value.splice(idx, 1)
  }

  function clear() {
    items.value = []
  }

  const itemCount = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0))

  const lines = computed(() =>
    items.value.map((item) => {
      const lineTotal = round2(item.price * item.quantity)
      const lineTax = round2(lineTotal * (item.taxRate / 100))
      return { ...item, lineTotal, lineTax }
    }),
  )

  const subtotal = computed(() => round2(lines.value.reduce((sum, l) => sum + l.lineTotal, 0)))
  const taxTotal = computed(() => round2(lines.value.reduce((sum, l) => sum + l.lineTax, 0)))
  const total = computed(() => round2(subtotal.value + taxTotal.value))

  return {
    items,
    itemCount,
    subtotal,
    taxTotal,
    total,
    addProduct,
    increment,
    decrement,
    setQuantity,
    removeItem,
    clear,
  }
})
