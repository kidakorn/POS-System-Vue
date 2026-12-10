<script setup>
import { onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import { Building2 } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import * as organizationApi from '@/services/organization'

const loading = ref(true)
const org = ref(null)
const name = ref('')
const saving = ref(false)

async function load() {
  loading.value = true
  try {
    org.value = await organizationApi.getOrganization()
    name.value = org.value.name
  } finally {
    loading.value = false
  }
}

async function save() {
  saving.value = true
  try {
    org.value = await organizationApi.updateOrganization({ name: name.value })
    toast.success('Organization updated')
  } catch (e) {
    toast.error(e.response?.data?.message || 'Something went wrong')
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">Organization</h1>
      <p class="text-sm text-muted-foreground">Organization settings.</p>
    </div>

    <Card class="max-w-lg">
      <CardHeader>
        <div class="mb-2 flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Building2 class="size-5" />
        </div>
        <CardTitle>Organization details</CardTitle>
        <CardDescription>Update your organization name.</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-4">
        <template v-if="loading">
          <Skeleton class="h-9 w-full" />
          <Skeleton class="h-4 w-2/3" />
        </template>
        <template v-else>
          <div class="flex flex-col gap-2">
            <Label for="org-name">Name</Label>
            <Input id="org-name" v-model="name" placeholder="Organization name" />
          </div>
          <div class="flex items-center gap-6 text-sm text-muted-foreground">
            <span>Slug: {{ org.slug }}</span>
            <span>{{ org.branchCount }} branches</span>
            <span>{{ org.userCount }} users</span>
          </div>
          <div>
            <Button :disabled="saving" @click="save">
              {{ saving ? 'Saving…' : 'Save changes' }}
            </Button>
          </div>
        </template>
      </CardContent>
    </Card>
  </div>
</template>
