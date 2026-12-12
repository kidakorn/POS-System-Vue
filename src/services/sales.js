import api from './api'

export function createSale(payload) {
  return api.post('/sales', payload).then((r) => r.data)
}
