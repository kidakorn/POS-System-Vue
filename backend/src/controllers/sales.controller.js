import * as salesService from '../services/sales.service.js'

export async function checkout(req, res) {
  const sale = await salesService.checkout(req.user.organizationId, req.user.id, req.body)
  res.status(201).json(sale)
}
