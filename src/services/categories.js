import api from './api'

export function listCategories() {
  return api.get('/categories').then((r) => r.data)
}

export function createCategory(payload) {
  return api.post('/categories', payload).then((r) => r.data)
}

export function updateCategory(id, payload) {
  return api.patch(`/categories/${id}`, payload).then((r) => r.data)
}

export function removeCategory(id) {
  return api.delete(`/categories/${id}`)
}
