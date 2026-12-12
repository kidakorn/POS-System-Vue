import { z } from 'zod'

export const createSaleSchema = z.object({
  branchId: z.string().min(1),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
  payments: z
    .array(
      z.object({
        paymentMethodId: z.string().min(1),
        amount: z.number().positive(),
      }),
    )
    .min(1),
  note: z.string().optional().nullable(),
})

export const returnSaleSchema = z.object({
  reason: z.string().optional().nullable(),
})
