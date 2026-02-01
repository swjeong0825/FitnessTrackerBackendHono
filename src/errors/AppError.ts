import type { ContentfulStatusCode } from 'hono/utils/http-status'
import type { ErrorCode } from './errorCodes'

export class AppError extends Error {
  status: ContentfulStatusCode
  code: ErrorCode
  details?: Record<string, unknown>

  constructor(
    status: ContentfulStatusCode,
    code: ErrorCode,
    message: string,
    details?: Record<string, unknown>
  ) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}
