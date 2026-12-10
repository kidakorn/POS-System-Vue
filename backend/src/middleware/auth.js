import { verifyToken } from '../utils/jwt.js'
import { HttpError } from '../utils/http-error.js'

export function requireAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return next(new HttpError(401, 'Authentication required'))
  }

  const token = header.slice(7)
  try {
    const payload = verifyToken(token)
    req.user = { id: payload.sub, organizationId: payload.organizationId }
    next()
  } catch {
    next(new HttpError(401, 'Invalid or expired token'))
  }
}
