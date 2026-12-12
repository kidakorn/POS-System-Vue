import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'

function toStockTransferDto(transfer) {
  return {
    id: transfer.id,
    fromBranchId: transfer.fromBranchId,
    fromBranchName: transfer.fromBranch.name,
    toBranchId: transfer.toBranchId,
    toBranchName: transfer.toBranch.name,
    note: transfer.note,
    performedBy: transfer.performedBy.name,
    items: transfer.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
    })),
    createdAt: transfer.createdAt,
  }
}

export async function listStockTransfers(organizationId, { limit }) {
  const transfers = await prisma.stockTransfer.findMany({
    where: { organizationId },
    include: { fromBranch: true, toBranch: true, performedBy: true, items: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
  return transfers.map(toStockTransferDto)
}

export async function createStockTransfer(
  organizationId,
  userId,
  { fromBranchId, toBranchId, items, note },
) {
  if (fromBranchId === toBranchId) {
    throw new HttpError(400, 'Source and destination branches must be different')
  }

  const [fromBranch, toBranch] = await Promise.all([
    prisma.branch.findFirst({ where: { id: fromBranchId, organizationId } }),
    prisma.branch.findFirst({ where: { id: toBranchId, organizationId } }),
  ])
  if (!fromBranch) throw new HttpError(400, 'Source branch not found')
  if (!toBranch) throw new HttpError(400, 'Destination branch not found')

  const productIds = items.map((item) => item.productId)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, organizationId },
  })
  const productMap = new Map(products.map((product) => [product.id, product]))

  const itemsData = items.map((item) => {
    const product = productMap.get(item.productId)
    if (!product) throw new HttpError(400, 'Product not found')
    return { productId: product.id, productName: product.name, quantity: item.quantity }
  })

  const transfer = await prisma.$transaction(async (tx) => {
    const created = await tx.stockTransfer.create({
      data: {
        organizationId,
        fromBranchId,
        toBranchId,
        note,
        performedById: userId,
        items: { create: itemsData },
      },
    })

    for (const item of itemsData) {
      const source = await tx.inventory.upsert({
        where: { branchId_productId: { branchId: fromBranchId, productId: item.productId } },
        update: {},
        create: { organizationId, branchId: fromBranchId, productId: item.productId, quantity: 0 },
      })
      const sourceNew = source.quantity - item.quantity
      if (sourceNew < 0) {
        throw new HttpError(400, `Insufficient stock for "${item.productName}"`)
      }
      await tx.inventory.update({ where: { id: source.id }, data: { quantity: sourceNew } })
      await tx.stockMovement.create({
        data: {
          organizationId,
          branchId: fromBranchId,
          productId: item.productId,
          type: 'stock_out',
          quantity: -item.quantity,
          balanceAfter: sourceNew,
          reference: created.id,
          note: 'Transfer out',
          performedById: userId,
        },
      })

      const destination = await tx.inventory.upsert({
        where: { branchId_productId: { branchId: toBranchId, productId: item.productId } },
        update: {},
        create: { organizationId, branchId: toBranchId, productId: item.productId, quantity: 0 },
      })
      const destinationNew = destination.quantity + item.quantity
      await tx.inventory.update({ where: { id: destination.id }, data: { quantity: destinationNew } })
      await tx.stockMovement.create({
        data: {
          organizationId,
          branchId: toBranchId,
          productId: item.productId,
          type: 'stock_in',
          quantity: item.quantity,
          balanceAfter: destinationNew,
          reference: created.id,
          note: 'Transfer in',
          performedById: userId,
        },
      })
    }

    return tx.stockTransfer.findUnique({
      where: { id: created.id },
      include: { fromBranch: true, toBranch: true, performedBy: true, items: true },
    })
  })

  return toStockTransferDto(transfer)
}
