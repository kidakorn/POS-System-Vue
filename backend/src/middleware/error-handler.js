import { ZodError } from 'zod'

import { Prisma } from '../generated/prisma/client.ts'
import { HttpError } from '../utils/http-error.js'
import { formatZodError } from '../validators/index.js'

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message })
  }

  if (err instanceof ZodError) {
    return res.status(400).json({ message: 'Validation failed', errors: formatZodError(err) })
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({ message: 'A record with this value already exists' })
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ message: 'Record not found' })
    }
  }

  console.error(err)
  res.status(500).json({ message: err.message || 'Internal server error' })
}
