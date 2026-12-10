import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'

const roleInclude = {
  rolePermissions: { include: { permission: true } },
  _count: { select: { userRoles: true } },
}

function toRoleDto(role) {
  return {
    id: role.id,
    name: role.name,
    description: role.description,
    isSystem: role.isSystem,
    userCount: role._count?.userRoles ?? 0,
    permissions: role.rolePermissions.map((rp) => rp.permission.key),
  }
}

export async function listRoles(organizationId) {
  const roles = await prisma.role.findMany({
    where: { organizationId },
    include: roleInclude,
    orderBy: { createdAt: 'asc' },
  })

  return roles.map(toRoleDto)
}

export async function createRole(organizationId, { name, description, permissionIds }) {
  const role = await prisma.role.create({
    data: {
      organizationId,
      name,
      description,
      rolePermissions: permissionIds?.length
        ? { create: permissionIds.map((permissionId) => ({ permissionId })) }
        : undefined,
    },
    include: roleInclude,
  })

  return toRoleDto(role)
}

export async function updateRole(id, { name, description, permissionIds }) {
  const data = {}

  if (name !== undefined) data.name = name
  if (description !== undefined) data.description = description
  if (permissionIds) {
    data.rolePermissions = {
      deleteMany: {},
      create: permissionIds.map((permissionId) => ({ permissionId })),
    }
  }

  const role = await prisma.role.update({
    where: { id },
    data,
    include: roleInclude,
  })

  return toRoleDto(role)
}

export async function removeRole(id) {
  const role = await prisma.role.findUnique({ where: { id } })
  if (!role) {
    throw new HttpError(404, 'Role not found')
  }
  if (role.isSystem) {
    throw new HttpError(400, 'System roles cannot be deleted')
  }

  await prisma.role.delete({ where: { id } })
}
