import { ZodError } from 'zod'

export function formatZodError(error) {
  if (error instanceof ZodError) {
    return error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }))
  }
  return [{ path: '', message: error.message }]
}
