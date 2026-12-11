import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'

function toCategoryDto(category) {
  return {
    id: category.id,
    name: category.name,
    description: category.description,
    status: category.status,
    productCount: category._count?.products ?? 0,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  }
}

export async function listCategories(organizationId) {
  const categories = await prisma.category.findMany({
    where: { organizationId },
    include: { _count: { select: { products: true } } },
    orderBy: { name: 'asc' },
  })

  return categories.map(toCategoryDto)
}

export async function createCategory(organizationId, { name, description, status }) {
  const category = await prisma.category.create({
    data: { organizationId, name, description, status },
    include: { _count: { select: { products: true } } },
  })

  return toCategoryDto(category)
}

export async function updateCategory(id, organizationId, { name, description, status }) {
  const category = await prisma.category.update({
    where: { id, organizationId },
    data: { name, description, status },
    include: { _count: { select: { products: true } } },
  })

  return toCategoryDto(category)
}

export async function removeCategory(id, organizationId) {
  const category = await prisma.category.findFirst({
    where: { id, organizationId },
    include: { _count: { select: { products: true } } },
  })

  if (!category) {
    throw new HttpError(404, 'Category not found')
  }

  if (category._count.products > 0) {
    throw new HttpError(400, 'Cannot delete a category that has products')
  }

  await prisma.category.delete({ where: { id } })
}
