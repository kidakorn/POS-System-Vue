import { z } from 'zod'

const status = z.enum(['active', 'inactive'])

const price = z.number().nonnegative()

export const createProductSchema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  barcode: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  costPrice: price.optional(),
  sellingPrice: price,
  taxRate: price.optional(),
  status: status.optional(),
  image: z.string().optional().nullable(),
})

export const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  sku: z.string().min(1).optional(),
  barcode: z.string().nullable().optional(),
  categoryId: z.string().nullable().optional(),
  costPrice: price.optional(),
  sellingPrice: price.optional(),
  taxRate: price.optional(),
  status: status.optional(),
  image: z.string().nullable().optional(),
})
