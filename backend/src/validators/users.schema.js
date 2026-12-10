import { z } from 'zod'

export const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  branchIds: z.array(z.string()).optional(),
  roleIds: z.array(z.string()).optional(),
})

export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  branchIds: z.array(z.string()).optional(),
  roleIds: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
})
