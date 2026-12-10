import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'
import { comparePassword } from '../utils/password.js'
import { signToken } from '../utils/jwt.js'

const userAccessInclude = {
  userRoles: {
    include: {
      role: {
        include: {
          rolePermissions: { include: { permission: true } },
        },
      },
    },
  },
  userBranches: { include: { branch: true } },
}

function serializeUser(user) {
  const roles = []
  const permissions = []
  const seen = new Set()

  for (const ur of user.userRoles) {
    roles.push(ur.role.name)
    for (const rp of ur.role.rolePermissions) {
      if (!seen.has(rp.permission.key)) {
        seen.add(rp.permission.key)
        permissions.push(rp.permission.key)
      }
    }
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    organizationId: user.organizationId,
    branches: user.userBranches.map((ub) => ({
      id: ub.branch.id,
      name: ub.branch.name,
      code: ub.branch.code,
    })),
    roles,
    permissions,
  }
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: userAccessInclude,
  })

  if (!user || !(await comparePassword(password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid email or password')
  }
  if (!user.isActive) {
    throw new HttpError(403, 'Account is disabled')
  }

  const token = signToken({ sub: user.id, organizationId: user.organizationId })
  return { token, user: serializeUser(user) }
}

export async function getMe(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: userAccessInclude,
  })

  if (!user) {
    throw new HttpError(404, 'User not found')
  }

  return serializeUser(user)
}
