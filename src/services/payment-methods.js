import api from './api'

export function listPaymentMethods() {
  return api.get('/payment-methods').then((r) => r.data)
}
