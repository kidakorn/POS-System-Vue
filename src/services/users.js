import api from './api'

export function listUsers(search) {
  return api
    .get('/users', { params: search ? { search } : {} })
    .then((r) => r.data)
}

export function createUser(payload) {
  return api.post('/users', payload).then((r) => r.data)
}

export function updateUser(id, payload) {
  return api.patch(`/users/${id}`, payload).then((r) => r.data)
}

export function removeUser(id) {
  return api.delete(`/users/${id}`)
}
