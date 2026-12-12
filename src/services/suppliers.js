import api from './api'

export function listSuppliers() {
  return api.get('/suppliers').then((r) => r.data)
}

export function createSupplier(payload) {
  return api.post('/suppliers', payload).then((r) => r.data)
}

export function updateSupplier(id, payload) {
  return api.patch(`/suppliers/${id}`, payload).then((r) => r.data)
}

export function removeSupplier(id) {
  return api.delete(`/suppliers/${id}`)
}
