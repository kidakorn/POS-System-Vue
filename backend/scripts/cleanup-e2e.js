import { prisma } from '../src/lib/prisma.js'

async function main() {
  const products = await prisma.product.findMany({
    where: {
      OR: [{ sku: { startsWith: 'E2E' } }, { name: { startsWith: 'E2E ' } }],
    },
  })
  const productIds = products.map((p) => p.id)

  if (productIds.length) {
    const sales = await prisma.sale.findMany({
      where: { items: { some: { productId: { in: productIds } } } },
      select: { id: true },
    })
    for (const sale of sales) {
      await prisma.sale.delete({ where: { id: sale.id } })
    }
    await prisma.product.deleteMany({ where: { id: { in: productIds } } })
  }

  console.log('cleaned E2E products:', productIds.length)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
