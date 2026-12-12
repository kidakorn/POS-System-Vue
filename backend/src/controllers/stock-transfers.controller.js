import * as stockTransfersService from '../services/stock-transfers.service.js'

export async function list(req, res) {
  const limit = Number(req.query.limit) || 50
  const transfers = await stockTransfersService.listStockTransfers(req.user.organizationId, { limit })
  res.json(transfers)
}

export async function create(req, res) {
  const transfer = await stockTransfersService.createStockTransfer(
    req.user.organizationId,
    req.user.id,
    req.body,
  )
  res.status(201).json(transfer)
}
