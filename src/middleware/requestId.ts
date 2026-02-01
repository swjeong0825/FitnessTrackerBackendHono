import { createMiddleware } from 'hono/factory'
import type { Bindings, Variables } from '../types'

export const requestId = createMiddleware<{ Bindings: Bindings; Variables: Variables }>(
  async (c, next) => {
    const id = crypto.randomUUID()
    c.set('requestId', id)
    c.header('x-request-id', id)
    await next()
  }
)
