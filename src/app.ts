import { Hono } from 'hono'
import type { Bindings, Variables } from './types'
import { requestId } from './middleware/requestId'
import { logging } from './middleware/logging'
import { requireAuth } from './middleware/auth'
import { errorHandler } from './errors/errorHandler'
import { ERROR_CODES } from './errors/errorCodes'
import { userRouter } from './entities/user/user.router.ts'
import { categoryRouter } from './entities/category/category.router.ts'
import { resourceRouter } from './entities/resource/resource.router.ts'
import { resourceCompletionRouter } from './entities/resourceCompletion/resourceCompletion.router.ts'
import { initializationRouter } from './entities/initialization/initialization.router.ts'

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>().basePath('/api')

app.use('*', requestId)
app.use('*', logging)
app.use('*', requireAuth)

app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  })
})

app.route('/', userRouter)
app.route('/', categoryRouter)
app.route('/', resourceRouter)
app.route('/', resourceCompletionRouter)
app.route('/', initializationRouter)

app.notFound((c) => {
  return c.json(
    {
      error: {
        code: ERROR_CODES.NOT_FOUND,
        message: 'Resource not found',
        details: {},
      },
    },
    404
  )
})

app.onError(errorHandler)

export default app
