import { prisma } from '../lib/prisma.js'
import { HttpError } from '../utils/http-error.js'

export function requirePermission(key) {
  return async (req, res, next) => {
    if (!req.user?.id) {
      return next(new HttpError(401, 'Authentication required'))
    }

    const count = await prisma.permission.count({
      where: {
        key,
        rolePermissions: {
          some: {
            role: {
              userRoles: { some: { userId: req.user.id } },
            },
          },
        },
      },
    })

    if (count === 0) {
      return next(new HttpError(403, 'You do not have permission to perform this action'))
    }

    next()
  }
}
