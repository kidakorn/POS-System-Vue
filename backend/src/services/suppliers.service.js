import { prisma } from '../lib/prisma.js'

function toSupplierDto(supplier) {
  return {
    id: supplier.id,
    name: supplier.name,
    contactPerson: supplier.contactPerson,
    phone: supplier.phone,
    email: supplier.email,
    address: supplier.address,
    isActive: supplier.isActive,
    createdAt: supplier.createdAt,
  }
}

export async function listSuppliers(organizationId) {
  const suppliers = await prisma.supplier.findMany({
    where: { organizationId },
    orderBy: { name: 'asc' },
  })
  return suppliers.map(toSupplierDto)
}

export async function createSupplier(organizationId, data) {
  const supplier = await prisma.supplier.create({ data: { organizationId, ...data } })
  return toSupplierDto(supplier)
}

export async function updateSupplier(id, organizationId, data) {
  const supplier = await prisma.supplier.update({ where: { id, organizationId }, data })
  return toSupplierDto(supplier)
}

export async function removeSupplier(id, organizationId) {
  await prisma.supplier.delete({ where: { id, organizationId } })
}
