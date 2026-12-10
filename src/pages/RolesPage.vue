<script setup>
import { computed, onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import { MoreHorizontal, Plus } from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import * as rolesApi from '@/services/roles'

const loading = ref(true)
const roles = ref([])
const permissions = ref([])

const dialogOpen = ref(false)
const editing = ref(null)
const saving = ref(false)
const form = ref({ name: '', description: '', permissionIds: [] })

const permissionGroups = computed(() => {
  const groups = {}
  for (const p of permissions.value) {
    const module = p.key.split('.')[0]
    if (!groups[module]) groups[module] = []
    groups[module].push(p)
  }
  return groups
})

async function load() {
  loading.value = true
  try {
    const [roleList, permissionList] = await Promise.all([
      rolesApi.listRoles(),
      rolesApi.listPermissions(),
    ])
    roles.value = roleList
    permissions.value = permissionList
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = null
  form.value = { name: '', description: '', permissionIds: [] }
  dialogOpen.value = true
}

function openEdit(role) {
  editing.value = role
  form.value = {
    name: role.name,
    description: role.description ?? '',
    permissionIds: role.permissions
      .map((key) => permissions.value.find((p) => p.key === key)?.id)
      .filter(Boolean),
  }
  dialogOpen.value = true
}

function togglePermission(id) {
  if (form.value.permissionIds.includes(id)) {
    form.value.permissionIds = form.value.permissionIds.filter((x) => x !== id)
  } else {
    form.value.permissionIds = [...form.value.permissionIds, id]
  }
}

async function save() {
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      description: form.value.description || null,
      permissionIds: form.value.permissionIds,
    }
    if (editing.value) {
      await rolesApi.updateRole(editing.value.id, payload)
      toast.success('Role updated')
    } else {
      await rolesApi.createRole(payload)
      toast.success('Role created')
    }
    dialogOpen.value = false
    await load()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

async function remove(role) {
  if (!window.confirm(`Delete role "${role.name}"?`)) return
  try {
    await rolesApi.removeRole(role.id)
    toast.success('Role deleted')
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
        <h1 class="text-2xl font-semibold tracking-tight">Roles</h1>
        <p class="text-sm text-muted-foreground">Manage roles and their permissions.</p>
      </div>
      <Button @click="openCreate">
        <Plus class="size-4" />
        Add role
      </Button>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Users</TableHead>
            <TableHead>Permissions</TableHead>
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
          <TableRow v-else-if="roles.length === 0">
            <TableCell colspan="4" class="py-8 text-center text-muted-foreground">
              No roles found.
            </TableCell>
          </TableRow>
          <TableRow v-for="role in roles" v-else :key="role.id">
            <TableCell>
              <div class="flex items-center gap-2">
                <span class="font-medium">{{ role.name }}</span>
                <Badge v-if="role.isSystem" variant="outline">System</Badge>
              </div>
              <div class="text-xs text-muted-foreground">{{ role.description }}</div>
            </TableCell>
            <TableCell class="text-muted-foreground">{{ role.userCount }}</TableCell>
            <TableCell class="text-muted-foreground">{{ role.permissions.length }}</TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm">
                    <MoreHorizontal class="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @select="openEdit(role)">Edit</DropdownMenuItem>
                  <DropdownMenuItem
                    v-if="!role.isSystem"
                    class="text-destructive"
                    @select="remove(role)"
                  >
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
      <DialogContent class="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ editing ? 'Edit role' : 'Add role' }}</DialogTitle>
          <DialogDescription>Choose the permissions this role grants.</DialogDescription>
        </DialogHeader>

        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <Label for="role-name">Name</Label>
            <Input id="role-name" v-model="form.name" placeholder="Role name" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="role-description">Description</Label>
            <Textarea id="role-description" v-model="form.description" />
          </div>
          <div class="flex max-h-72 flex-col gap-4 overflow-y-auto rounded-md border p-3">
            <div v-for="(perms, module) in permissionGroups" :key="module" class="flex flex-col gap-1">
              <span class="text-xs font-semibold uppercase text-muted-foreground">
                {{ module }}
              </span>
              <label
                v-for="p in perms"
                :key="p.id"
                class="flex items-center gap-2 text-sm"
              >
                <Checkbox
                  :model-value="form.permissionIds.includes(p.id)"
                  @update:model-value="togglePermission(p.id)"
                />
                {{ p.name }}
              </label>
            </div>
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
