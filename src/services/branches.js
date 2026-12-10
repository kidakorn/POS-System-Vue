import api from './api'

export function listBranches() {
  return api.get('/branches').then((r) => r.data)
}

export function createBranch(payload) {
  return api.post('/branches', payload).then((r) => r.data)
}

export function updateBranch(id, payload) {
  return api.patch(`/branches/${id}`, payload).then((r) => r.data)
}

export function removeBranch(id) {
  return api.delete(`/branches/${id}`)
}
