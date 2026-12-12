import { z } from 'zod'

export const createPurchaseOrderSchema = z.object({
  supplierId: z.string().min(1),
  branchId: z.string().min(1),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
        costPrice: z.number().nonnegative(),
      }),
    )
    .min(1),
  note: z.string().optional().nullable(),
})
