import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'
import { hashPassword } from '../utils/password.js'

const userInclude = {
  userRoles: { include: { role: true } },
  userBranches: { include: { branch: true } },
}

function toUserDto(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isActive: user.isActive,
    branches: user.userBranches.map((ub) => ({
      id: ub.branch.id,
      name: ub.branch.name,
      code: ub.branch.code,
    })),
    roles: user.userRoles.map((ur) => ({ id: ur.role.id, name: ur.role.name })),
    createdAt: user.createdAt,
  }
}

export async function listUsers(organizationId, { search }) {
  const users = await prisma.user.findMany({
    where: {
      organizationId,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: userInclude,
    orderBy: { createdAt: 'desc' },
  })

  return users.map(toUserDto)
}

export async function createUser(
  organizationId,
  { name, email, password, branchIds, roleIds },
) {
  const user = await prisma.user.create({
    data: {
      organizationId,
      name,
      email,
      passwordHash: await hashPassword(password),
      userRoles: roleIds?.length
        ? { create: roleIds.map((roleId) => ({ roleId })) }
        : undefined,
      userBranches: branchIds?.length
        ? { create: branchIds.map((branchId) => ({ branchId })) }
        : undefined,
    },
    include: userInclude,
  })

  return toUserDto(user)
}

export async function updateUser(id, { password, roleIds, branchIds, ...rest }) {
  const data = { ...rest }

  if (password) {
    data.passwordHash = await hashPassword(password)
  }
  if (roleIds) {
    data.userRoles = {
      deleteMany: {},
      create: roleIds.map((roleId) => ({ roleId })),
    }
  }
  if (branchIds) {
    data.userBranches = {
      deleteMany: {},
      create: branchIds.map((branchId) => ({ branchId })),
    }
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    include: userInclude,
  })

  return toUserDto(user)
}

export async function removeUser(id, currentUserId) {
  if (id === currentUserId) {
    throw new HttpError(400, 'You cannot delete your own account')
  }

  await prisma.user.delete({ where: { id } })
}
