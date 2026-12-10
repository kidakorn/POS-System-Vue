import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import * as authApi from '@/services/auth'

const TOKEN_KEY = 'pos_token'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem(TOKEN_KEY))

  const isAuthenticated = computed(() => Boolean(token.value))

  function hasPermission(key) {
    return user.value?.permissions?.includes(key) ?? false
  }

  async function login(credentials) {
    const data = await authApi.login(credentials)
    token.value = data.token
    localStorage.setItem(TOKEN_KEY, data.token)
    user.value = data.user
    return data.user
  }

  async function fetchMe() {
    const me = await authApi.me()
    user.value = me
    return me
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
  }

  return { user, token, isAuthenticated, hasPermission, login, fetchMe, logout }
})
