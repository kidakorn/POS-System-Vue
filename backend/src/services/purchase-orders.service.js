import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'

function round2(value) {
  return Math.round(value * 100) / 100
}

function generatePoNumber() {
  const d = new Date()
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `PO-${ymd}-${rand}`
}

function toPurchaseOrderDto(order) {
  return {
    id: order.id,
    poNumber: order.poNumber,
    supplierId: order.supplierId,
    supplierName: order.supplier.name,
    branchId: order.branchId,
    branchName: order.branch.name,
    status: order.status,
    total: Number(order.total),
    note: order.note,
    items: order.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      costPrice: Number(item.costPrice),
    })),
    createdAt: order.createdAt,
  }
}

export async function listPurchaseOrders(organizationId, { status, limit }) {
  const orders = await prisma.purchaseOrder.findMany({
    where: { organizationId, ...(status ? { status } : {}) },
    include: { supplier: true, branch: true, items: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
  return orders.map(toPurchaseOrderDto)
}

export async function createPurchaseOrder(
  organizationId,
  userId,
  { supplierId, branchId, items, note },
) {
  const [supplier, branch] = await Promise.all([
    prisma.supplier.findFirst({ where: { id: supplierId, organizationId } }),
    prisma.branch.findFirst({ where: { id: branchId, organizationId } }),
  ])
  if (!supplier) throw new HttpError(400, 'Supplier not found')
  if (!branch) throw new HttpError(400, 'Branch not found')

  const productIds = items.map((item) => item.productId)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, organizationId },
  })
  const productMap = new Map(products.map((product) => [product.id, product]))

  const itemsData = items.map((item) => {
    const product = productMap.get(item.productId)
    if (!product) throw new HttpError(400, 'Product not found')
    return {
      productId: product.id,
      productName: product.name,
      quantity: item.quantity,
      costPrice: item.costPrice,
    }
  })

  const total = round2(itemsData.reduce((sum, item) => sum + item.quantity * Number(item.costPrice), 0))
  const poNumber = generatePoNumber()

  const order = await prisma.purchaseOrder.create({
    data: {
      organizationId,
      supplierId,
      branchId,
      poNumber,
      status: 'pending',
      total,
      note,
      createdById: userId,
      items: { create: itemsData },
    },
    include: { supplier: true, branch: true, items: true },
  })

  return toPurchaseOrderDto(order)
}

export async function receivePurchaseOrder(id, organizationId, userId) {
  const order = await prisma.purchaseOrder.findFirst({
    where: { id, organizationId },
    include: { items: true },
  })
  if (!order) throw new HttpError(404, 'Purchase order not found')
  if (order.status !== 'pending') {
    throw new HttpError(400, 'Only pending purchase orders can be received')
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.purchaseOrder.update({ where: { id: order.id }, data: { status: 'received' } })

    for (const item of order.items) {
      const inventory = await tx.inventory.upsert({
        where: { branchId_productId: { branchId: order.branchId, productId: item.productId } },
        update: {},
        create: { organizationId, branchId: order.branchId, productId: item.productId, quantity: 0 },
      })
      const newQuantity = inventory.quantity + item.quantity
      await tx.inventory.update({ where: { id: inventory.id }, data: { quantity: newQuantity } })
      await tx.stockMovement.create({
        data: {
          organizationId,
          branchId: order.branchId,
          productId: item.productId,
          type: 'stock_in',
          quantity: item.quantity,
          balanceAfter: newQuantity,
          reference: order.poNumber,
          note: 'Purchase received',
          performedById: userId,
        },
      })
    }

    return tx.purchaseOrder.findUnique({
      where: { id: order.id },
      include: { supplier: true, branch: true, items: true },
    })
  })

  return toPurchaseOrderDto(updated)
}
