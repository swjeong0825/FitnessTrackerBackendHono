import { Hono } from 'hono'
import type { Bindings, Variables } from '../../types'
import { createDb } from '../../db/drizzle'
import { ensurePathUserMatchesAuth } from '../../middleware/auth'
import { ResourceRepositoryD1 } from './resource.repository.d1'
import { ResourceService } from './resource.service'
import { CategoryRepositoryD1 } from '../category/category.repository.d1'
import { UserRepositoryD1 } from '../user/user.repository.d1'
import { ResourceCompletionRepositoryD1 } from '../resourceCompletion/resourceCompletion.repository.d1'

type Env = { Bindings: Bindings; Variables: Variables }

export const resourceRouter = new Hono<Env>()

resourceRouter.use('/users/:userId/*', ensurePathUserMatchesAuth)
resourceRouter.use('/users/:userId/resources', ensurePathUserMatchesAuth)

resourceRouter.get('/users/:userId/resources', async (c) => {
  const userId = c.req.param('userId')
  const db = createDb(c.env.DB)
  const service = new ResourceService(
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new CategoryRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  const resources = await service.list(userId)
  return c.json(resources)
})

resourceRouter.get('/users/:userId/resources-with-completions', async (c) => {
  const userId = c.req.param('userId')
  const db = createDb(c.env.DB)
  const service = new ResourceService(
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new CategoryRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  const resources = await service.listWithCompletions(userId)
  return c.json(resources)
})

resourceRouter.post('/users/:userId/resources', async (c) => {
  const userId = c.req.param('userId')
  const payload = await c.req.json()
  const db = createDb(c.env.DB)
  const service = new ResourceService(
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new CategoryRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  const resource = await service.create(userId, payload)
  return c.json(resource, 201)
})

resourceRouter.put('/resources/:resourceId', async (c) => {
  const userId = c.get('auth').userId
  const resourceId = c.req.param('resourceId')
  const payload = await c.req.json()
  const db = createDb(c.env.DB)
  const service = new ResourceService(
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new CategoryRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  const resource = await service.update(userId, resourceId, payload)
  return c.json(resource)
})

resourceRouter.delete('/resources/:resourceId', async (c) => {
  const userId = c.get('auth').userId
  const resourceId = c.req.param('resourceId')
  const db = createDb(c.env.DB)
  const service = new ResourceService(
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new CategoryRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  await service.remove(userId, resourceId)
  return c.body(null, 204)
})
