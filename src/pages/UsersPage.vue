<script setup>
import { onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import { MoreHorizontal, Plus } from '@lucide/vue'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import * as branchesApi from '@/services/branches'
import * as rolesApi from '@/services/roles'
import * as usersApi from '@/services/users'

const loading = ref(true)
const users = ref([])
const roles = ref([])
const branches = ref([])

const dialogOpen = ref(false)
const editing = ref(null)
const saving = ref(false)
const form = ref({ name: '', email: '', password: '', branchIds: [], roleIds: [] })

async function loadUsers() {
  loading.value = true
  try {
    users.value = await usersApi.listUsers()
  } finally {
    loading.value = false
  }
}

async function loadOptions() {
  const [roleList, branchList] = await Promise.all([
    rolesApi.listRoles(),
    branchesApi.listBranches(),
  ])
  roles.value = roleList
  branches.value = branchList
}

function openCreate() {
  editing.value = null
  form.value = { name: '', email: '', password: '', branchIds: [], roleIds: [] }
  dialogOpen.value = true
}

function openEdit(user) {
  editing.value = user
  form.value = {
    name: user.name,
    email: user.email,
    password: '',
    branchIds: user.branches.map((b) => b.id),
    roleIds: user.roles.map((r) => r.id),
  }
  dialogOpen.value = true
}

function toggleRole(roleId) {
  if (form.value.roleIds.includes(roleId)) {
    form.value.roleIds = form.value.roleIds.filter((id) => id !== roleId)
  } else {
    form.value.roleIds = [...form.value.roleIds, roleId]
  }
}

function toggleBranch(branchId) {
  if (form.value.branchIds.includes(branchId)) {
    form.value.branchIds = form.value.branchIds.filter((id) => id !== branchId)
  } else {
    form.value.branchIds = [...form.value.branchIds, branchId]
  }
}

async function save() {
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      email: form.value.email,
      branchIds: form.value.branchIds,
      roleIds: form.value.roleIds,
    }
    if (form.value.password) payload.password = form.value.password

    if (editing.value) {
      await usersApi.updateUser(editing.value.id, payload)
      toast.success('User updated')
    } else {
      await usersApi.createUser(payload)
      toast.success('User created')
    }
    dialogOpen.value = false
    await loadUsers()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

async function toggleActive(user) {
  const previous = user.isActive
  user.isActive = !user.isActive
  try {
    await usersApi.updateUser(user.id, { isActive: user.isActive })
    toast.success('User updated')
  } catch (e) {
    user.isActive = previous
    toast.error(e.response?.data?.message || 'Something went wrong')
  }
}

async function remove(user) {
  if (!window.confirm(`Delete ${user.name}?`)) return
  try {
    await usersApi.removeUser(user.id)
    toast.success('User deleted')
    await loadUsers()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  }
}

onMounted(() => {
  loadUsers()
  loadOptions()
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Users</h1>
        <p class="text-sm text-muted-foreground">Manage users and their access.</p>
      </div>
      <Button @click="openCreate">
        <Plus class="size-4" />
        Add user
      </Button>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Branch</TableHead>
            <TableHead>Roles</TableHead>
            <TableHead>Active</TableHead>
            <TableHead class="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="loading">
            <TableRow v-for="i in 3" :key="i">
              <TableCell colspan="5">
                <Skeleton class="h-6 w-full" />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else-if="users.length === 0">
            <TableCell colspan="5" class="py-8 text-center text-muted-foreground">
              No users found.
            </TableCell>
          </TableRow>
          <TableRow v-for="user in users" v-else :key="user.id">
            <TableCell>
              <div class="font-medium">{{ user.name }}</div>
              <div class="text-xs text-muted-foreground">{{ user.email }}</div>
            </TableCell>
            <TableCell>
              <div class="flex flex-wrap gap-1">
                <Badge v-for="b in user.branches" :key="b.id" variant="outline">
                  {{ b.name }}
                </Badge>
                <span v-if="user.branches.length === 0" class="text-muted-foreground">—</span>
              </div>
            </TableCell>
            <TableCell>
              <div class="flex flex-wrap gap-1">
                <Badge v-for="role in user.roles" :key="role.id" variant="secondary">
                  {{ role.name }}
                </Badge>
              </div>
            </TableCell>
            <TableCell>
              <Switch :model-value="user.isActive" @update:model-value="toggleActive(user)" />
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <Button variant="ghost" size="icon-sm">
                    <MoreHorizontal class="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem @select="openEdit(user)">Edit</DropdownMenuItem>
                  <DropdownMenuItem class="text-destructive" @select="remove(user)">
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
          <DialogTitle>{{ editing ? 'Edit user' : 'Add user' }}</DialogTitle>
        </DialogHeader>

        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <Label for="name">Name</Label>
            <Input id="name" v-model="form.name" placeholder="Full name" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="email">Email</Label>
            <Input id="email" v-model="form.email" type="email" placeholder="you@example.com" />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="password">
              {{ editing ? 'New password (optional)' : 'Password' }}
            </Label>
            <Input id="password" v-model="form.password" type="password" />
          </div>
          <div class="flex flex-col gap-2">
            <Label>Branches</Label>
            <div class="flex flex-col gap-2 rounded-md border p-3">
              <label
                v-for="b in branches"
                :key="b.id"
                class="flex items-center gap-2 text-sm"
              >
                <Checkbox
                  :model-value="form.branchIds.includes(b.id)"
                  @update:model-value="toggleBranch(b.id)"
                />
                {{ b.name }}
              </label>
              <span v-if="branches.length === 0" class="text-sm text-muted-foreground">
                No branches available.
              </span>
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <Label>Roles</Label>
            <div class="flex flex-col gap-2 rounded-md border p-3">
              <label
                v-for="role in roles"
                :key="role.id"
                class="flex items-center gap-2 text-sm"
              >
                <Checkbox
                  :model-value="form.roleIds.includes(role.id)"
                  @update:model-value="toggleRole(role.id)"
                />
                {{ role.name }}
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
