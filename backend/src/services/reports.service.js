import { prisma } from '../lib/prisma.js'

function round2(value) {
  return Math.round(value * 100) / 100
}

function num(value) {
  return Number(value)
}

export async function getDashboard(organizationId) {
  const sales = await prisma.sale.findMany({
    where: { organizationId, status: 'completed' },
    include: { branch: true, user: true },
    orderBy: { createdAt: 'desc' },
  })

  const totalSales = round2(sales.reduce((sum, s) => sum + num(s.total), 0))
  const totalTransactions = sales.length
  const avgTransaction = totalTransactions ? round2(totalSales / totalTransactions) : 0

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const salesToday = round2(
    sales.filter((s) => s.createdAt >= todayStart).reduce((sum, s) => sum + num(s.total), 0),
  )

  const byBranchMap = {}
  for (const s of sales) {
    byBranchMap[s.branchId] = (byBranchMap[s.branchId] || 0) + num(s.total)
  }
  const salesByBranch = Object.entries(byBranchMap).map(([branchId, total]) => ({
    branchName: sales.find((s) => s.branchId === branchId)?.branch.name ?? '—',
    total: round2(total),
  }))

  const items = await prisma.saleItem.findMany({
    where: { sale: { organizationId, status: 'completed' } },
    select: { productName: true, quantity: true },
  })
  const productMap = {}
  for (const item of items) {
    productMap[item.productName] = (productMap[item.productName] || 0) + item.quantity
  }
  const topProducts = Object.entries(productMap)
    .map(([productName, quantity]) => ({ productName, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)

  const inventories = await prisma.inventory.findMany({
    where: { organizationId },
    include: { product: true },
  })
  const stockMap = {}
  for (const inv of inventories) {
    stockMap[inv.productId] = {
      productName: inv.product.name,
      quantity: (stockMap[inv.productId]?.quantity || 0) + inv.quantity,
    }
  }
  const lowStock = Object.values(stockMap)
    .filter((x) => x.quantity <= 0)
    .sort((a, b) => a.quantity - b.quantity)

  const recentTransactions = sales.slice(0, 5).map((s) => ({
    id: s.id,
    saleNumber: s.saleNumber,
    branchName: s.branch.name,
    cashier: s.user.name,
    total: num(s.total),
    createdAt: s.createdAt,
  }))

  return {
    totalSales,
    totalTransactions,
    avgTransaction,
    salesToday,
    salesByBranch,
    topProducts,
    lowStock,
    recentTransactions,
  }
}

export async function getSalesReport(organizationId, { from, to, branchId }) {
  const where = { organizationId, status: 'completed' }
  if (branchId) where.branchId = branchId
  if (from || to) {
    where.createdAt = {}
    if (from) where.createdAt.gte = new Date(from)
    if (to) where.createdAt.lte = new Date(`${to}T23:59:59.999Z`)
  }

  const sales = await prisma.sale.findMany({
    where,
    include: { branch: true },
  })

  const total = round2(sales.reduce((sum, s) => sum + num(s.total), 0))
  const count = sales.length
  const avg = count ? round2(total / count) : 0

  const byBranchMap = {}
  for (const s of sales) {
    byBranchMap[s.branchId] = (byBranchMap[s.branchId] || 0) + num(s.total)
  }
  const byBranch = Object.entries(byBranchMap).map(([id, value]) => ({
    branchName: sales.find((s) => s.branchId === id)?.branch.name ?? '—',
    total: round2(value),
  }))

  const saleIds = sales.map((s) => s.id)
  let topProducts = []
  if (saleIds.length) {
    const items = await prisma.saleItem.findMany({
      where: { saleId: { in: saleIds } },
      select: { productName: true, quantity: true },
    })
    const productMap = {}
    for (const item of items) {
      productMap[item.productName] = (productMap[item.productName] || 0) + item.quantity
    }
    topProducts = Object.entries(productMap)
      .map(([productName, quantity]) => ({ productName, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10)
  }

  const byDayMap = {}
  for (const s of sales) {
    const day = s.createdAt.toISOString().slice(0, 10)
    byDayMap[day] = (byDayMap[day] || 0) + num(s.total)
  }
  const byDay = Object.entries(byDayMap)
    .map(([date, value]) => ({ date, total: round2(value) }))
    .sort((a, b) => a.date.localeCompare(b.date))

  return { total, count, avg, byBranch, topProducts, byDay }
}
