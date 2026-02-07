import { Hono } from 'hono'
import type { Bindings, Variables } from '../../types'
import { createDb } from '../../db/drizzle'
import { ensurePathUserMatchesAuth } from '../../middleware/auth'
import { CategoryRepositoryD1 } from './category.repository.d1'
import { CategoryService } from './category.service'
import { UserRepositoryD1 } from '../user/user.repository.d1'
import { ResourceRepositoryD1 } from '../resource/resource.repository.d1'
import { ResourceCompletionRepositoryD1 } from '../resourceCompletion/resourceCompletion.repository.d1'

type Env = { Bindings: Bindings; Variables: Variables }

export const categoryRouter = new Hono<Env>()

categoryRouter.use('/users/:userId/*', ensurePathUserMatchesAuth)
categoryRouter.use('/users/:userId/categories', ensurePathUserMatchesAuth)

categoryRouter.get('/users/:userId/categories', async (c) => {
  const userId = c.req.param('userId')
  const db = createDb(c.env.DB)
  const service = new CategoryService(
    new CategoryRepositoryD1(db),
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  const categories = await service.list(userId)
  return c.json(categories)
})

categoryRouter.post('/users/:userId/categories', async (c) => {
  const userId = c.req.param('userId')
  const payload = await c.req.json()
  const db = createDb(c.env.DB)

  console.log("flag0")
  
  const service = new CategoryService(
    new CategoryRepositoryD1(db),
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new UserRepositoryD1(db)
  )

  console.log("flag1")
  const category = await service.create(userId, payload)
  console.log("flag2")

  return c.json(category, 201)
})

categoryRouter.put('/categories/:categoryId', async (c) => {
  const userId = c.get('auth').userId
  const categoryId = c.req.param('categoryId')
  const payload = await c.req.json()
  const db = createDb(c.env.DB)
  const service = new CategoryService(
    new CategoryRepositoryD1(db),
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  const category = await service.update(userId, categoryId, payload)
  return c.json(category)
})

categoryRouter.delete('/categories/:categoryId', async (c) => {
  const userId = c.get('auth').userId
  const categoryId = c.req.param('categoryId')
  const db = createDb(c.env.DB)
  const service = new CategoryService(
    new CategoryRepositoryD1(db),
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db),
    new UserRepositoryD1(db)
  )
  await service.remove(userId, categoryId)
  return c.body(null, 204)
})
