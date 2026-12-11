import { z } from 'zod'

const status = z.enum(['active', 'inactive'])

export const createCategorySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  status: status.optional(),
})

export const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  status: status.optional(),
})
