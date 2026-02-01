import { createMiddleware } from 'hono/factory'
import type { Bindings, Variables } from '../types'

export const logging = createMiddleware<{ Bindings: Bindings; Variables: Variables }>(
  async (c, next) => {
    const start = Date.now()
    try {
      await next()
    } finally {
      const requestId = c.get('requestId')
      const auth = c.get('auth')
      const latencyMs = Date.now() - start
      const routeName = c.req.routePath ?? c.req.path

      const log = {
        requestId,
        method: c.req.method,
        path: c.req.path,
        routeName,
        status: c.res.status,
        latencyMs,
        userId: auth?.userId ?? null,
      }

      console.log(JSON.stringify(log))
    }
  }
)
