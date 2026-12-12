<script setup>
import { onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import { MoreHorizontal, Plus } from '@lucide/vue'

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
import * as suppliersApi from '@/services/suppliers'

const loading = ref(true)
const suppliers = ref([])

const dialogOpen = ref(false)
const editing = ref(null)
const saving = ref(false)
const form = ref({ name: '', contactPerson: '', phone: '', email: '', address: '', isActive: true })

const deleteOpen = ref(false)
const deleteTarget = ref(null)
const deleting = ref(false)

async function load() {
  loading.value = true
  try {
    suppliers.value = await suppliersApi.listSuppliers()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = null
  form.value = { name: '', contactPerson: '', phone: '', email: '', address: '', isActive: true }
  dialogOpen.value = true
}

function openEdit(supplier) {
  editing.value = supplier
  form.value = {
    name: supplier.name,
    contactPerson: supplier.contactPerson ?? '',
    phone: supplier.phone ?? '',
    email: supplier.email ?? '',
    address: supplier.address ?? '',
    isActive: supplier.isActive,
  }
  dialogOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      contactPerson: form.value.contactPerson || null,
      phone: form.value.phone || null,
      email: form.value.email || null,
      address: form.value.address || null,
      isActive: form.value.isActive,
    }
    if (editing.value) {
      await suppliersApi.updateSupplier(editing.value.id, payload)
      toast.success('Supplier updated')
    } else {
      await suppliersApi.createSupplier(payload)
      toast.success('Supplier created')
    }
    dialogOpen.value = false
    await load()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

async function toggleActive(supplier) {
  const previous = supplier.isActive
  supplier.isActive = !supplier.isActive
  try {
    await suppliersApi.updateSupplier(supplier.id, { isActive: supplier.isActive })
    toast.success('Supplier updated')
  } catch (e) {
    supplier.isActive = previous
    toast.error(e.response?.data?.message || 'Something went wrong')
  }
}

function openDelete(supplier) {
  deleteTarget.value = supplier
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await suppliersApi.removeSupplier(deleteTarget.value.id)
    toast.success('Supplier deleted')
    deleteOpen.value = false
    await load()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    deleting.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Suppliers</h1>
        <p class="text-sm text-muted-foreground">Manage your suppliers.</p>
      </div>
      <Button @click="openCreate">
        <Plus class="size-4" />
        Add supplier
      </Button>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Active</TableHead>
            <TableHead class="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="loading">
            <TableRow v-for="i in 3" :key="i">
              <TableCell colspan="6">
                <Skeleton class="h-6 w-full" />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else-if="suppliers.length === 0">
            <TableCell colspan="6" class="py-8 text-center text-muted-foreground">
              No suppliers found.
            </TableCell>
          </TableRow>
          <TableRow v-for="supplier in suppliers" v-else :key="supplier.id">
            <TableCell class="font-medium">{{ supplier.name }}</TableCell>
            <TableCell class="text-muted-foreground">{{ supplier.contactPerson ?? '—' }}</TableCell>
            <TableCell class="text-muted-foreground">{{ supplier.phone ?? '—' }}</TableCell>
            <TableCell class="text-muted-foreground">{{ supplier.email ?? '—' }}</TableCell>
            <TableCell>
              <Switch
                :model-value="supplier.isActive"
                @update:model-value="toggleActive(supplier)"
              />
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm">
                    <MoreHorizontal class="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @select="openEdit(supplier)">Edit</DropdownMenuItem>
                  <DropdownMenuItem class="text-destructive" @select="openDelete(supplier)">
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
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ editing ? 'Edit supplier' : 'Add supplier' }}</DialogTitle>
        </DialogHeader>

        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <Label for="supplier-name">Name</Label>
            <Input id="supplier-name" v-model="form.name" placeholder="Supplier name" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="supplier-contact">Contact person</Label>
            <Input id="supplier-contact" v-model="form.contactPerson" placeholder="Contact (optional)" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="supplier-phone">Phone</Label>
            <Input id="supplier-phone" v-model="form.phone" placeholder="Phone (optional)" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="supplier-email">Email</Label>
            <Input id="supplier-email" v-model="form.email" type="email" placeholder="Email (optional)" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="supplier-address">Address</Label>
            <Input id="supplier-address" v-model="form.address" placeholder="Address (optional)" />
          </div>
          <div class="flex items-center gap-2">
            <Switch v-model="form.isActive" />
            <Label>Active</Label>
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
      :title="`Delete supplier '${deleteTarget?.name}'?`"
      description="This action cannot be undone."
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>
