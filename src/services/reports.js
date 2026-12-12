import api from './api'

export function getDashboard() {
  return api.get('/reports/dashboard').then((r) => r.data)
}

export function getSalesReport(params) {
  return api.get('/reports/sales', { params }).then((r) => r.data)
}
