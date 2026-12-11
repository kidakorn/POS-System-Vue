import * as inventoryService from '../services/inventory.service.js'

export async function list(req, res) {
  const items = await inventoryService.listInventory(req.user.organizationId, {
    branchId: req.query.branchId,
    search: req.query.search,
  })
  res.json(items)
}

export async function listMovements(req, res) {
  const limit = Number(req.query.limit) || 50
  const items = await inventoryService.listMovements(req.user.organizationId, {
    branchId: req.query.branchId,
    productId: req.query.productId,
    type: req.query.type,
    limit,
  })
  res.json(items)
}

export async function createMovement(req, res) {
  const movement = await inventoryService.createMovement(
    req.user.organizationId,
    req.user.id,
    req.body,
  )
  res.status(201).json(movement)
}
