<script setup>
import { onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import { MoreHorizontal, Plus } from '@lucide/vue'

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import * as branchesApi from '@/services/branches'

const loading = ref(true)
const branches = ref([])

const dialogOpen = ref(false)
const editing = ref(null)
const saving = ref(false)
const form = ref({ name: '', code: '', address: '', phone: '' })

async function load() {
  loading.value = true
  try {
    branches.value = await branchesApi.listBranches()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = null
  form.value = { name: '', code: '', address: '', phone: '' }
  dialogOpen.value = true
}

function openEdit(branch) {
  editing.value = branch
  form.value = {
    name: branch.name,
    code: branch.code,
    address: branch.address ?? '',
    phone: branch.phone ?? '',
  }
  dialogOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      code: form.value.code,
      address: form.value.address || null,
      phone: form.value.phone || null,
    }
    if (editing.value) {
      await branchesApi.updateBranch(editing.value.id, payload)
      toast.success('Branch updated')
    } else {
      await branchesApi.createBranch(payload)
      toast.success('Branch created')
    }
    dialogOpen.value = false
    await load()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

async function remove(branch) {
  if (!window.confirm(`Delete branch "${branch.name}"?`)) return
  try {
    await branchesApi.removeBranch(branch.id)
    toast.success('Branch deleted')
    await load()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  }
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Branches</h1>
        <p class="text-sm text-muted-foreground">Manage your branches.</p>
      </div>
      <Button @click="openCreate">
        <Plus class="size-4" />
        Add branch
      </Button>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Users</TableHead>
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
          <TableRow v-else-if="branches.length === 0">
            <TableCell colspan="6" class="py-8 text-center text-muted-foreground">
              No branches found.
            </TableCell>
          </TableRow>
          <TableRow v-for="branch in branches" v-else :key="branch.id">
            <TableCell class="font-medium">{{ branch.name }}</TableCell>
            <TableCell class="text-muted-foreground">{{ branch.code }}</TableCell>
            <TableCell class="text-muted-foreground">{{ branch.address ?? '—' }}</TableCell>
            <TableCell class="text-muted-foreground">{{ branch.phone ?? '—' }}</TableCell>
            <TableCell class="text-muted-foreground">{{ branch.userCount }}</TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm">
                    <MoreHorizontal class="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @select="openEdit(branch)">Edit</DropdownMenuItem>
                  <DropdownMenuItem class="text-destructive" @select="remove(branch)">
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
          <DialogTitle>{{ editing ? 'Edit branch' : 'Add branch' }}</DialogTitle>
        </DialogHeader>

        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <Label for="branch-name">Name</Label>
            <Input id="branch-name" v-model="form.name" placeholder="Branch name" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="branch-code">Code</Label>
            <Input id="branch-code" v-model="form.code" placeholder="e.g. BKK01" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="branch-address">Address</Label>
            <Input id="branch-address" v-model="form.address" placeholder="Address (optional)" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="branch-phone">Phone</Label>
            <Input id="branch-phone" v-model="form.phone" placeholder="Phone (optional)" />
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
  </div>
</template>
