import { prisma } from '../lib/prisma.js'

function toBranchDto(branch) {
  return {
    id: branch.id,
    name: branch.name,
    code: branch.code,
    address: branch.address,
    phone: branch.phone,
    userCount: branch._count?.userBranches ?? 0,
    createdAt: branch.createdAt,
  }
}

export async function listBranches(organizationId) {
  const branches = await prisma.branch.findMany({
    where: { organizationId },
    include: { _count: { select: { userBranches: true } } },
    orderBy: { name: 'asc' },
  })

  return branches.map(toBranchDto)
}

export async function createBranch(organizationId, { name, code, address, phone }) {
  const branch = await prisma.branch.create({
    data: { organizationId, name, code, address, phone },
    include: { _count: { select: { userBranches: true } } },
  })

  return toBranchDto(branch)
}

export async function updateBranch(id, { name, code, address, phone }) {
  const branch = await prisma.branch.update({
    where: { id },
    data: { name, code, address, phone },
    include: { _count: { select: { userBranches: true } } },
  })

  return toBranchDto(branch)
}

export async function removeBranch(id) {
  await prisma.branch.delete({ where: { id } })
}
