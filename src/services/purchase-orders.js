import api from './api'

export function listPurchaseOrders(params) {
  return api.get('/purchase-orders', { params }).then((r) => r.data)
}

export function createPurchaseOrder(payload) {
  return api.post('/purchase-orders', payload).then((r) => r.data)
}

export function receivePurchaseOrder(id) {
  return api.post(`/purchase-orders/${id}/receive`).then((r) => r.data)
}
