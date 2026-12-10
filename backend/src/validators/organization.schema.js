import { z } from 'zod'

export const updateOrganizationSchema = z.object({
  name: z.string().min(1),
})
