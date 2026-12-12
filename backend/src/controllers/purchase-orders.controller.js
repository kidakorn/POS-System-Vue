import * as purchaseOrdersService from '../services/purchase-orders.service.js'

export async function list(req, res) {
  const limit = Number(req.query.limit) || 50
  const orders = await purchaseOrdersService.listPurchaseOrders(req.user.organizationId, {
    status: req.query.status,
    limit,
  })
  res.json(orders)
}

export async function create(req, res) {
  const order = await purchaseOrdersService.createPurchaseOrder(
    req.user.organizationId,
    req.user.id,
    req.body,
  )
  res.status(201).json(order)
}

export async function receive(req, res) {
  const order = await purchaseOrdersService.receivePurchaseOrder(
    req.params.id,
    req.user.organizationId,
    req.user.id,
  )
  res.json(order)
}
