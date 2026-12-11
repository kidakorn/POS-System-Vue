import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'

const productInclude = { category: true }

function toNumber(value) {
  return value === null || value === undefined ? value : Number(value)
}

function toProductDto(product) {
  return {
    id: product.id,
    name: product.name,
    sku: product.sku,
    barcode: product.barcode,
    categoryId: product.categoryId,
    category: product.category
      ? { id: product.category.id, name: product.category.name }
      : null,
    costPrice: toNumber(product.costPrice),
    sellingPrice: toNumber(product.sellingPrice),
    taxRate: toNumber(product.taxRate),
    status: product.status,
    image: product.image,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  }
}

async function assertCategoryInOrg(categoryId, organizationId) {
  if (!categoryId) return
  const category = await prisma.category.findFirst({
    where: { id: categoryId, organizationId },
  })
  if (!category) {
    throw new HttpError(400, 'Category not found')
  }
}

export async function listProducts(organizationId, { search, categoryId, status }) {
  const products = await prisma.product.findMany({
    where: {
      organizationId,
      ...(categoryId ? { categoryId } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { sku: { contains: search, mode: 'insensitive' } },
              { barcode: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: productInclude,
    orderBy: { createdAt: 'desc' },
  })

  return products.map(toProductDto)
}

export async function createProduct(
  organizationId,
  { name, sku, barcode, categoryId, costPrice, sellingPrice, taxRate, status, image },
) {
  await assertCategoryInOrg(categoryId, organizationId)

  const product = await prisma.product.create({
    data: {
      organizationId,
      name,
      sku,
      barcode,
      categoryId,
      costPrice,
      sellingPrice,
      taxRate,
      status,
      image,
    },
    include: productInclude,
  })

  return toProductDto(product)
}

export async function updateProduct(
  id,
  organizationId,
  { name, sku, barcode, categoryId, costPrice, sellingPrice, taxRate, status, image },
) {
  await assertCategoryInOrg(categoryId, organizationId)

  const product = await prisma.product.update({
    where: { id, organizationId },
    data: {
      name,
      sku,
      barcode,
      categoryId,
      costPrice,
      sellingPrice,
      taxRate,
      status,
      image,
    },
    include: productInclude,
  })

  return toProductDto(product)
}

export async function removeProduct(id, organizationId) {
  await prisma.product.delete({ where: { id, organizationId } })
}
