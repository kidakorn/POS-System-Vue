import { z } from 'zod'

export const createMovementSchema = z.object({
  branchId: z.string().min(1),
  productId: z.string().min(1),
  type: z.enum(['stock_in', 'stock_out', 'adjustment']),
  quantity: z.number().int().min(0),
  note: z.string().optional().nullable(),
})
