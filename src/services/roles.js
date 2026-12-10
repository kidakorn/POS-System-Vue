import api from './api'

export function listRoles() {
  return api.get('/roles').then((r) => r.data)
}

export function createRole(payload) {
  return api.post('/roles', payload).then((r) => r.data)
}

export function updateRole(id, payload) {
  return api.patch(`/roles/${id}`, payload).then((r) => r.data)
}

export function removeRole(id) {
  return api.delete(`/roles/${id}`)
}

export function listPermissions() {
  return api.get('/permissions').then((r) => r.data)
}
