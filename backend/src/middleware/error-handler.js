import { ZodError } from 'zod'

import { Prisma } from '../generated/prisma/client.ts'
import { HttpError } from '../utils/http-error.js'
import { formatZodError } from '../validators/index.js'

function uniqueViolationFields(err) {
  // Prisma (non-driver-adapter) exposes the fields in meta.target
  const target = err.meta?.target
  if (Array.isArray(target) && target.length > 0) {
    return target.filter((f) => f !== 'organizationId')
  }

  // Prisma 7 driver adapter wraps the constraint name, e.g. "Product_sku_key"
  const index = err.meta?.driverAdapterError?.cause?.constraint?.index
  if (typeof index !== 'string' || index.length === 0) return []

  const modelName = err.meta?.modelName
  let body = index
  if (modelName && body.startsWith(`${modelName}_`)) {
    body = body.slice(modelName.length + 1)
  }
  if (body.endsWith('_key')) {
    body = body.slice(0, -4)
  }

  return body.split('_').filter((f) => f && f !== 'organizationId')
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message })
  }

  if (err instanceof ZodError) {
    return res.status(400).json({ message: 'Validation failed', errors: formatZodError(err) })
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const fields = uniqueViolationFields(err)
      if (fields.length > 0) {
        return res.status(409).json({
          message: 'A record with this value already exists',
          errors: fields.map((path) => ({ path, message: 'This value already exists' })),
        })
      }
      return res.status(409).json({ message: 'A record with this value already exists' })
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ message: 'Record not found' })
    }
    if (err.code === 'P2003') {
      return res
        .status(409)
        .json({ message: 'This record is referenced by other records and cannot be deleted' })
    }
  }

  console.error(err)
  res.status(500).json({ message: err.message || 'Internal server error' })
}
