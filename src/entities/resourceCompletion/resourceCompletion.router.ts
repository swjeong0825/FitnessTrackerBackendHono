import { Hono } from 'hono'
import type { Bindings, Variables } from '../../types'
import { createDb } from '../../db/drizzle'
import { ensurePathUserMatchesAuth } from '../../middleware/auth'
import { ResourceCompletionRepositoryD1 } from './resourceCompletion.repository.d1'
import { ResourceCompletionService } from './resourceCompletion.service'
import { ResourceRepositoryD1 } from '../resource/resource.repository.d1'
import { UserRepositoryD1 } from '../user/user.repository.d1'

type Env = { Bindings: Bindings; Variables: Variables }

export const resourceCompletionRouter = new Hono<Env>()

resourceCompletionRouter.use('/users/:userId/*', ensurePathUserMatchesAuth)
resourceCompletionRouter.use('/users/:userId/completions', ensurePathUserMatchesAuth)

resourceCompletionRouter.get('/users/:userId/completions', async (c) => {
  const userId = c.req.param('userId')
  const { startDate, endDate } = c.req.query()
  const db = createDb(c.env.DB)
  const service = new ResourceCompletionService(
    new ResourceCompletionRepositoryD1(db),
    new ResourceRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  const completions = await service.list(userId, startDate, endDate)
  return c.json(completions)
})

resourceCompletionRouter.post('/users/:userId/completions', async (c) => {
  const userId = c.req.param('userId')
  const payload = await c.req.json()
  const db = createDb(c.env.DB)
  const service = new ResourceCompletionService(
    new ResourceCompletionRepositoryD1(db),
    new ResourceRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  const completion = await service.create(userId, payload)
  return c.json(completion, 201)
})

resourceCompletionRouter.delete('/completions/:completionId', async (c) => {
  const userId = c.get('auth').userId
  const completionId = c.req.param('completionId')
  const db = createDb(c.env.DB)
  const service = new ResourceCompletionService(
    new ResourceCompletionRepositoryD1(db),
    new ResourceRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  await service.remove(userId, completionId)
  return c.body(null, 204)
})
