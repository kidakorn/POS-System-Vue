import api from './api'

export function listInventory(params) {
  return api.get('/inventory', { params }).then((r) => r.data)
}

export function listMovements(params) {
  return api.get('/inventory/movements', { params }).then((r) => r.data)
}

export function createMovement(payload) {
  return api.post('/inventory/movements', payload).then((r) => r.data)
}
