import api from './api'

export function login(credentials) {
  return api.post('/auth/login', credentials).then((r) => r.data)
}

export function me() {
  return api.get('/auth/me').then((r) => r.data)
}
