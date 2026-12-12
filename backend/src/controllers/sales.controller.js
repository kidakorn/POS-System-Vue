import * as salesService from '../services/sales.service.js'

export async function checkout(req, res) {
  const sale = await salesService.checkout(req.user.organizationId, req.user.id, req.body)
  res.status(201).json(sale)
}

export async function list(req, res) {
  const limit = Number(req.query.limit) || 50
  const sales = await salesService.listSales(req.user.organizationId, {
    branchId: req.query.branchId,
    search: req.query.search,
    status: req.query.status,
    limit,
  })
  res.json(sales)
}

export async function get(req, res) {
  const sale = await salesService.getSale(req.params.id, req.user.organizationId)
  res.json(sale)
}

export async function cancel(req, res) {
  const sale = await salesService.cancelSale(req.params.id, req.user.organizationId, req.user.id)
  res.json(sale)
}

export async function returnSale(req, res) {
  const saleReturn = await salesService.returnSale(
    req.params.id,
    req.user.organizationId,
    req.user.id,
    req.body,
  )
  res.status(201).json(saleReturn)
}
