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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { Textarea } from '@/components/ui/textarea'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import * as categoriesApi from '@/services/categories'

const loading = ref(true)
const categories = ref([])

const dialogOpen = ref(false)
const editing = ref(null)
const saving = ref(false)
const form = ref({ name: '', description: '', status: 'active' })
const formErrors = ref({})

const deleteOpen = ref(false)
const deleteTarget = ref(null)
const deleting = ref(false)

async function load() {
  loading.value = true
  try {
    categories.value = await categoriesApi.listCategories()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = null
  form.value = { name: '', description: '', status: 'active' }
  formErrors.value = {}
  dialogOpen.value = true
}

function openEdit(category) {
  editing.value = category
  form.value = {
    name: category.name,
    description: category.description ?? '',
    status: category.status,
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
      name: form.value.name,
      description: form.value.description || null,
      status: form.value.status,
    }
    if (editing.value) {
      await categoriesApi.updateCategory(editing.value.id, payload)
      toast.success('Category updated')
    } else {
      await categoriesApi.createCategory(payload)
      toast.success('Category created')
    }
    dialogOpen.value = false
    await load()
  } catch (e) {
    applyErrors(e.response?.data)
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(category) {
  const next = category.status === 'active' ? 'inactive' : 'active'
  const previous = category.status
  category.status = next
  try {
    await categoriesApi.updateCategory(category.id, { status: next })
    toast.success('Category updated')
  } catch (e) {
    category.status = previous
    toast.error(e.response?.data?.message || 'Something went wrong')
  }
}

function openDelete(category) {
  deleteTarget.value = category
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await categoriesApi.removeCategory(deleteTarget.value.id)
    toast.success('Category deleted')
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
        <h1 class="text-2xl font-semibold tracking-tight">Categories</h1>
        <p class="text-sm text-muted-foreground">Organize your products into categories.</p>
      </div>
      <Button @click="openCreate">
        <Plus class="size-4" />
        Add category
      </Button>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Products</TableHead>
            <TableHead>Status</TableHead>
            <TableHead class="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="loading">
            <TableRow v-for="i in 3" :key="i">
              <TableCell colspan="4">
                <Skeleton class="h-6 w-full" />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else-if="categories.length === 0">
            <TableCell colspan="4" class="py-8 text-center text-muted-foreground">
              No categories found.
            </TableCell>
          </TableRow>
          <TableRow v-for="category in categories" v-else :key="category.id">
            <TableCell>
              <div class="font-medium">{{ category.name }}</div>
              <div v-if="category.description" class="text-xs text-muted-foreground">
                {{ category.description }}
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="outline">{{ category.productCount }}</Badge>
            </TableCell>
            <TableCell>
              <div class="flex items-center gap-2">
                <Switch
                  :model-value="category.status === 'active'"
                  @update:model-value="toggleStatus(category)"
                />
                <span class="text-sm text-muted-foreground">
                  {{ category.status === 'active' ? 'Active' : 'Inactive' }}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm">
                    <MoreHorizontal class="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @select="openEdit(category)">Edit</DropdownMenuItem>
                  <DropdownMenuItem class="text-destructive" @select="openDelete(category)">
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
          <DialogTitle>{{ editing ? 'Edit category' : 'Add category' }}</DialogTitle>
        </DialogHeader>

        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <Label for="category-name">Name</Label>
            <Input
              id="category-name"
              v-model="form.name"
              placeholder="Category name"
              :class="formErrors.name ? 'border-destructive focus-visible:ring-destructive' : ''"
              @input="clearError('name')"
            />
            <p v-if="formErrors.name" class="text-sm text-destructive">{{ formErrors.name }}</p>
          </div>
          <div class="flex flex-col gap-2">
            <Label for="category-description">Description</Label>
            <Textarea
              id="category-description"
              v-model="form.description"
              placeholder="Description (optional)"
            />
          </div>
          <div class="flex flex-col gap-2">
            <Label>Status</Label>
            <Select v-model="form.status">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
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
      :title="`Delete category '${deleteTarget?.name}'?`"
      description="This action cannot be undone."
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>
