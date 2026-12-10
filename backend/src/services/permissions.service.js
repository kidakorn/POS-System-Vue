import { prisma } from '../lib/prisma.js'

export async function listPermissions() {
  const permissions = await prisma.permission.findMany({
    orderBy: { key: 'asc' },
  })

  return permissions.map((p) => ({
    id: p.id,
    key: p.key,
    name: p.name,
    description: p.description,
  }))
}
