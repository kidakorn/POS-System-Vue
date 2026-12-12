import api from './api'

export function listStockTransfers(params) {
  return api.get('/stock-transfers', { params }).then((r) => r.data)
}

export function createStockTransfer(payload) {
  return api.post('/stock-transfers', payload).then((r) => r.data)
}
