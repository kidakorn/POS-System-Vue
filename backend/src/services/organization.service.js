import { prisma } from '../lib/prisma.js'

export async function getOrganization(organizationId) {
  const org = await prisma.organization.findUnique({
    where: { id: organizationId },
    include: { _count: { select: { branches: true, users: true } } },
  })

  return {
    id: org.id,
    name: org.name,
    slug: org.slug,
    branchCount: org._count.branches,
    userCount: org._count.users,
  }
}

export async function updateOrganization(organizationId, { name }) {
  const org = await prisma.organization.update({
    where: { id: organizationId },
    data: { name },
  })

  return { id: org.id, name: org.name, slug: org.slug }
}
