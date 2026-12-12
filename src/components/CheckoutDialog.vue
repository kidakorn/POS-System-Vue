<script setup>
import { computed, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Plus, Trash2 } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import * as paymentMethodsApi from '@/services/payment-methods'
import * as salesApi from '@/services/sales'
import { useCartStore } from '@/stores/cart'

const props = defineProps({
  open: { type: Boolean, default: false },
  branchId: { type: String, default: '' },
  total: { type: Number, default: 0 },
})

const emit = defineEmits(['update:open', 'completed'])

const cart = useCartStore()

const methods = ref([])
const payments = ref([])
const newMethodId = ref('')
const newAmount = ref('')
const submitting = ref(false)

function round2(value) {
  return Math.round(value * 100) / 100
}

function money(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toFixed(2) : '0.00'
}

const paid = computed(() => round2(payments.value.reduce((sum, p) => sum + p.amount, 0)))
const remaining = computed(() => round2(props.total - paid.value))

async function loadMethods() {
  methods.value = await paymentMethodsApi.listPaymentMethods()
  if (!newMethodId.value && methods.value.length) {
    newMethodId.value = methods.value[0].id
  }
}

function addPayment() {
  if (!newMethodId.value) return
  const input = Number(newAmount.value)
  const amount = round2(
    Number.isFinite(input) && input > 0 ? Math.min(input, remaining.value) : remaining.value,
  )
  if (amount <= 0) return
  payments.value.push({ methodId: newMethodId.value, amount })
  newAmount.value = ''
}

function removePayment(index) {
  payments.value.splice(index, 1)
}

function methodName(id) {
  return methods.value.find((m) => m.id === id)?.name ?? ''
}

async function submit() {
  if (remaining.value > 0.005 || cart.items.length === 0) return
  submitting.value = true
  try {
    const sale = await salesApi.createSale({
      branchId: props.branchId,
      items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      payments: payments.value.map((p) => ({ paymentMethodId: p.methodId, amount: p.amount })),
    })
    toast.success('Sale completed')
    emit('completed', sale)
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    submitting.value = false
  }
}

watch(
  () => props.open,
  (val) => {
    if (val) {
      payments.value = []
      newAmount.value = money(props.total)
      loadMethods()
    }
  },
)
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Checkout</DialogTitle>
      </DialogHeader>

      <div class="flex flex-col gap-4">
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted-foreground">Total due</span>
          <span class="text-lg font-semibold">{{ money(total) }}</span>
        </div>
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted-foreground">Remaining</span>
          <span class="font-medium" :class="remaining > 0 ? 'text-destructive' : 'text-emerald-600'">
            {{ money(remaining) }}
          </span>
        </div>

        <div v-if="payments.length > 0" class="flex flex-col gap-2">
          <Label>Payments</Label>
          <div class="flex flex-col gap-2">
            <div
              v-for="(p, index) in payments"
              :key="index"
              class="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
            >
              <span>{{ methodName(p.methodId) }}</span>
              <span class="flex items-center gap-2">
                <span class="font-medium">{{ money(p.amount) }}</span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  @click="removePayment(index)"
                >
                  <Trash2 class="size-4" />
                </Button>
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <Label>Add payment</Label>
          <div class="flex gap-2">
            <Select v-model="newMethodId">
              <SelectTrigger class="flex-1">
                <SelectValue placeholder="Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="m in methods" :key="m.id" :value="m.id">
                  {{ m.name }}
                </SelectItem>
              </SelectContent>
            </Select>
            <Input
              v-model.number="newAmount"
              type="number"
              min="0"
              step="0.01"
              class="w-28"
              placeholder="Amount"
            />
            <Button variant="outline" @click="addPayment">
              <Plus class="size-4" />
              Add
            </Button>
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="emit('update:open', false)">Cancel</Button>
        <Button :disabled="submitting || remaining > 0.005 || cart.items.length === 0" @click="submit">
          {{ submitting ? 'Processing…' : 'Complete sale' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
