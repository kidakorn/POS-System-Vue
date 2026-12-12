import { prisma } from '../lib/prisma.js'

function toDto(method) {
  return {
    id: method.id,
    name: method.name,
    type: method.type,
    isActive: method.isActive,
  }
}

export async function listActivePaymentMethods(organizationId) {
  const methods = await prisma.paymentMethod.findMany({
    where: { organizationId, isActive: true },
    orderBy: { name: 'asc' },
  })

  return methods.map(toDto)
}
