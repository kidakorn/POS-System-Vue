import api from './api'

export function listSales(params) {
  return api.get('/sales', { params }).then((r) => r.data)
}

export function getSale(id) {
  return api.get(`/sales/${id}`).then((r) => r.data)
}

export function createSale(payload) {
  return api.post('/sales', payload).then((r) => r.data)
}

export function cancelSale(id) {
  return api.post(`/sales/${id}/cancel`).then((r) => r.data)
}

export function returnSale(id, payload) {
  return api.post(`/sales/${id}/return`, payload).then((r) => r.data)
}
