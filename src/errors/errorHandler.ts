import type { Context } from 'hono'
import { ZodError } from 'zod'
import { AppError } from './AppError'
import { ERROR_CODES } from './errorCodes'

const formatZodDetails = (error: ZodError) => {
  const details: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'root'
    details[key] = issue.message
  }
  return details
}

export const errorHandler = (err: Error, c: Context) => {
  if (err instanceof AppError) {
    return c.json(
      {
        error: {
          code: err.code,
          message: err.message,
          details: err.details ?? {},
        },
      },
      err.status
    )
  }

  if (err instanceof ZodError) {
    return c.json(
      {
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid request data',
          details: formatZodDetails(err),
        },
      },
      400
    )
  }

  const requestId = c.get('requestId')
  console.error('Unhandled error', { requestId, error: err })
  return c.json(
    {
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: 'Internal server error',
        details: {},
      },
    },
    500
  )
}
