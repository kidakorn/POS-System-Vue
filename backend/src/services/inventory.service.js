import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'

function toInventoryDto(inventory) {
  return {
    id: inventory.id,
    branchId: inventory.branchId,
    branchName: inventory.branch.name,
    productId: inventory.productId,
    productName: inventory.product.name,
    sku: inventory.product.sku,
    quantity: inventory.quantity,
    updatedAt: inventory.updatedAt,
  }
}

function toMovementDto(movement) {
  return {
    id: movement.id,
    branchId: movement.branchId,
    branchName: movement.branch.name,
    productId: movement.productId,
    productName: movement.product.name,
    sku: movement.product.sku,
    type: movement.type,
    quantity: movement.quantity,
    balanceAfter: movement.balanceAfter,
    note: movement.note,
    reference: movement.reference,
    performedBy: movement.performedBy.name,
    createdAt: movement.createdAt,
  }
}

export async function listInventory(organizationId, { branchId, search }) {
  const inventories = await prisma.inventory.findMany({
    where: {
      organizationId,
      ...(branchId ? { branchId } : {}),
      ...(search
        ? {
            OR: [
              { product: { name: { contains: search, mode: 'insensitive' } } },
              { product: { sku: { contains: search, mode: 'insensitive' } } },
              { product: { barcode: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    },
    include: { branch: true, product: true },
    orderBy: { product: { name: 'asc' } },
  })

  return inventories.map(toInventoryDto)
}

export async function listMovements(organizationId, { branchId, productId, type, limit }) {
  const movements = await prisma.stockMovement.findMany({
    where: {
      organizationId,
      ...(branchId ? { branchId } : {}),
      ...(productId ? { productId } : {}),
      ...(type ? { type } : {}),
    },
    include: { branch: true, product: true, performedBy: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  return movements.map(toMovementDto)
}

export async function createMovement(
  organizationId,
  userId,
  { branchId, productId, type, quantity, note },
) {
  const [branch, product] = await Promise.all([
    prisma.branch.findFirst({ where: { id: branchId, organizationId } }),
    prisma.product.findFirst({ where: { id: productId, organizationId } }),
  ])

  if (!branch) throw new HttpError(400, 'Branch not found')
  if (!product) throw new HttpError(400, 'Product not found')

  if ((type === 'stock_in' || type === 'stock_out') && quantity <= 0) {
    throw new HttpError(400, 'Quantity must be greater than zero')
  }

  const movement = await prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.upsert({
      where: { branchId_productId: { branchId, productId } },
      update: {},
      create: { organizationId, branchId, productId, quantity: 0 },
    })

    const current = inventory.quantity
    let delta
    let balanceAfter

    if (type === 'stock_in') {
      delta = quantity
      balanceAfter = current + quantity
    } else if (type === 'stock_out') {
      delta = -quantity
      balanceAfter = current - quantity
      if (balanceAfter < 0) {
        throw new HttpError(400, 'Insufficient stock')
      }
    } else {
      delta = quantity - current
      balanceAfter = quantity
    }

    await tx.inventory.update({
      where: { id: inventory.id },
      data: { quantity: balanceAfter },
    })

    return tx.stockMovement.create({
      data: {
        organizationId,
        branchId,
        productId,
        type,
        quantity: delta,
        balanceAfter,
        note,
        performedById: userId,
      },
      include: { branch: true, product: true, performedBy: true },
    })
  })

  return toMovementDto(movement)
}
