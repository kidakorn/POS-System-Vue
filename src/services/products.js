import api from './api'

export function listProducts(params) {
  return api.get('/products', { params }).then((r) => r.data)
}

export function createProduct(payload) {
  return api.post('/products', payload).then((r) => r.data)
}

export function updateProduct(id, payload) {
  return api.patch(`/products/${id}`, payload).then((r) => r.data)
}

export function removeProduct(id) {
  return api.delete(`/products/${id}`)
}
