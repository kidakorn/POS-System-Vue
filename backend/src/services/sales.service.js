import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'

function round2(value) {
  return Math.round(value * 100) / 100
}

function generateSaleNumber() {
  const d = new Date()
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `S-${ymd}-${rand}`
}

function toSaleDto(sale) {
  return {
    id: sale.id,
    saleNumber: sale.saleNumber,
    branchId: sale.branchId,
    branchName: sale.branch.name,
    cashier: sale.user.name,
    subtotal: Number(sale.subtotal),
    taxTotal: Number(sale.taxTotal),
    discount: Number(sale.discount),
    total: Number(sale.total),
    status: sale.status,
    note: sale.note,
    items: sale.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      sku: item.sku,
      quantity: item.quantity,
      price: Number(item.price),
      taxRate: Number(item.taxRate),
      total: Number(item.total),
    })),
    payments: sale.payments.map((payment) => ({
      paymentMethodId: payment.paymentMethodId,
      paymentMethodName: payment.paymentMethod.name,
      amount: Number(payment.amount),
    })),
    createdAt: sale.createdAt,
  }
}

export async function checkout(organizationId, userId, { branchId, items, payments, note }) {
  const branch = await prisma.branch.findFirst({ where: { id: branchId, organizationId } })
  if (!branch) throw new HttpError(400, 'Branch not found')

  const productIds = items.map((item) => item.productId)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, organizationId },
  })
  const productMap = new Map(products.map((product) => [product.id, product]))

  let subtotal = 0
  let taxTotal = 0
  const saleItemsData = []

  for (const item of items) {
    const product = productMap.get(item.productId)
    if (!product) throw new HttpError(400, 'Product not found')
    if (product.status !== 'active') {
      throw new HttpError(400, `Product "${product.name}" is inactive`)
    }

    const price = Number(product.sellingPrice)
    const taxRate = Number(product.taxRate)
    const lineTotal = round2(price * item.quantity)

    subtotal += lineTotal
    taxTotal += round2(lineTotal * (taxRate / 100))

    saleItemsData.push({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: item.quantity,
      price,
      taxRate,
      total: lineTotal,
    })
  }

  subtotal = round2(subtotal)
  taxTotal = round2(taxTotal)
  const total = round2(subtotal + taxTotal)

  const paymentsSum = round2(payments.reduce((sum, payment) => sum + Number(payment.amount), 0))
  if (Math.abs(paymentsSum - total) > 0.01) {
    throw new HttpError(
      400,
      `Payments total (${paymentsSum.toFixed(2)}) does not match sale total (${total.toFixed(2)})`,
    )
  }

  const methodIds = payments.map((payment) => payment.paymentMethodId)
  const methods = await prisma.paymentMethod.findMany({
    where: { id: { in: methodIds }, organizationId, isActive: true },
  })
  const methodMap = new Map(methods.map((method) => [method.id, method]))
  for (const payment of payments) {
    if (!methodMap.has(payment.paymentMethodId)) {
      throw new HttpError(400, 'Payment method not found')
    }
  }

  const saleNumber = generateSaleNumber()

  const sale = await prisma.$transaction(async (tx) => {
    const created = await tx.sale.create({
      data: {
        organizationId,
        branchId,
        userId,
        saleNumber,
        subtotal,
        taxTotal,
        discount: 0,
        total,
        note,
        items: { create: saleItemsData },
        payments: {
          create: payments.map((payment) => ({
            paymentMethodId: payment.paymentMethodId,
            amount: payment.amount,
          })),
        },
      },
    })

    for (const item of saleItemsData) {
      const inventory = await tx.inventory.upsert({
        where: { branchId_productId: { branchId, productId: item.productId } },
        update: {},
        create: { organizationId, branchId, productId: item.productId, quantity: 0 },
      })

      const newQuantity = inventory.quantity - item.quantity
      if (newQuantity < 0) {
        throw new HttpError(400, `Insufficient stock for "${item.productName}"`)
      }

      await tx.inventory.update({
        where: { id: inventory.id },
        data: { quantity: newQuantity },
      })

      await tx.stockMovement.create({
        data: {
          organizationId,
          branchId,
          productId: item.productId,
          type: 'stock_out',
          quantity: -item.quantity,
          balanceAfter: newQuantity,
          reference: saleNumber,
          note: 'Sale',
          performedById: userId,
        },
      })
    }

    return tx.sale.findUnique({
      where: { id: created.id },
      include: {
        items: true,
        payments: { include: { paymentMethod: true } },
        branch: true,
        user: true,
      },
    })
  })

  return toSaleDto(sale)
}

function toSaleSummaryDto(sale) {
  return {
    id: sale.id,
    saleNumber: sale.saleNumber,
    branchName: sale.branch.name,
    cashier: sale.user.name,
    total: Number(sale.total),
    itemCount: sale.items.reduce((sum, item) => sum + item.quantity, 0),
    status: sale.status,
    createdAt: sale.createdAt,
  }
}

function toSaleReturnDto(saleReturn) {
  return {
    id: saleReturn.id,
    saleId: saleReturn.saleId,
    saleNumber: saleReturn.sale.saleNumber,
    total: Number(saleReturn.total),
    reason: saleReturn.reason,
    performedBy: saleReturn.performedBy.name,
    items: saleReturn.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      price: Number(item.price),
      total: Number(item.total),
    })),
    createdAt: saleReturn.createdAt,
  }
}

export async function listSales(organizationId, { branchId, search, status, limit }) {
  const sales = await prisma.sale.findMany({
    where: {
      organizationId,
      ...(branchId ? { branchId } : {}),
      ...(status ? { status } : {}),
      ...(search ? { saleNumber: { contains: search, mode: 'insensitive' } } : {}),
    },
    include: { branch: true, user: true, items: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  return sales.map(toSaleSummaryDto)
}

export async function getSale(id, organizationId) {
  const sale = await prisma.sale.findFirst({
    where: { id, organizationId },
    include: {
      items: true,
      payments: { include: { paymentMethod: true } },
      branch: true,
      user: true,
    },
  })

  if (!sale) throw new HttpError(404, 'Sale not found')

  return toSaleDto(sale)
}

async function revertStock(tx, { organizationId, branchId, userId, sale, note }) {
  for (const item of sale.items) {
    const inventory = await tx.inventory.upsert({
      where: { branchId_productId: { branchId, productId: item.productId } },
      update: {},
      create: { organizationId, branchId, productId: item.productId, quantity: 0 },
    })

    const newQuantity = inventory.quantity + item.quantity
    await tx.inventory.update({ where: { id: inventory.id }, data: { quantity: newQuantity } })

    await tx.stockMovement.create({
      data: {
        organizationId,
        branchId,
        productId: item.productId,
        type: 'stock_in',
        quantity: item.quantity,
        balanceAfter: newQuantity,
        reference: sale.saleNumber,
        note,
        performedById: userId,
      },
    })
  }
}

export async function cancelSale(id, organizationId, userId) {
  const sale = await prisma.sale.findFirst({
    where: { id, organizationId },
    include: { items: true },
  })

  if (!sale) throw new HttpError(404, 'Sale not found')
  if (sale.status !== 'completed') {
    throw new HttpError(400, 'Only completed sales can be cancelled')
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.sale.update({ where: { id: sale.id }, data: { status: 'cancelled' } })
    await revertStock(tx, {
      organizationId,
      branchId: sale.branchId,
      userId,
      sale,
      note: 'Sale cancelled',
    })

    return tx.sale.findUnique({
      where: { id: sale.id },
      include: {
        items: true,
        payments: { include: { paymentMethod: true } },
        branch: true,
        user: true,
      },
    })
  })

  return toSaleDto(updated)
}

export async function returnSale(id, organizationId, userId, { reason }) {
  const sale = await prisma.sale.findFirst({
    where: { id, organizationId },
    include: { items: true },
  })

  if (!sale) throw new HttpError(404, 'Sale not found')
  if (sale.status !== 'completed') {
    throw new HttpError(400, 'Only completed sales can be returned')
  }

  const saleReturn = await prisma.$transaction(async (tx) => {
    const created = await tx.saleReturn.create({
      data: {
        organizationId,
        saleId: sale.id,
        total: sale.total,
        reason,
        performedById: userId,
        items: {
          create: sale.items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price,
            total: item.total,
          })),
        },
      },
    })

    await tx.sale.update({ where: { id: sale.id }, data: { status: 'refunded' } })
    await revertStock(tx, {
      organizationId,
      branchId: sale.branchId,
      userId,
      sale,
      note: 'Sale returned',
    })

    return tx.saleReturn.findUnique({
      where: { id: created.id },
      include: { sale: true, items: true, performedBy: true },
    })
  })

  return toSaleReturnDto(saleReturn)
}
