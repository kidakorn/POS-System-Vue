import api from './api'

export function getOrganization() {
  return api.get('/organization').then((r) => r.data)
}

export function updateOrganization(payload) {
  return api.patch('/organization', payload).then((r) => r.data)
}
