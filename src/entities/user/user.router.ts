import { Hono } from 'hono'
import type { Bindings, Variables } from '../../types'
import { createDb } from '../../db/drizzle'
import { ensurePathUserMatchesAuth } from '../../middleware/auth'
import { CategoryRepositoryD1 } from '../category/category.repository.d1'
import { ResourceRepositoryD1 } from '../resource/resource.repository.d1'
import { ResourceCompletionRepositoryD1 } from '../resourceCompletion/resourceCompletion.repository.d1'
import { UserService } from './user.service'

type Env = { Bindings: Bindings; Variables: Variables }

export const userRouter = new Hono<Env>()

userRouter.use('/users/:userId/*', ensurePathUserMatchesAuth)
userRouter.use('/users/:userId/data', ensurePathUserMatchesAuth)

userRouter.get('/users/:userId/data', async (c) => {
  const userId = c.req.param('userId')
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/e586b82b-ac42-4a15-8ab2-e7106ca5f4a5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'user.router.ts:18',message:'Handler entry',data:{userId,envExists:!!c.env,dbExists:!!c.env?.DB,envType:typeof c.env,dbType:typeof c.env?.DB},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,B,C'})}).catch(()=>{});
  // #endregion
  const db = createDb(c.env.DB)
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/e586b82b-ac42-4a15-8ab2-e7106ca5f4a5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'user.router.ts:22',message:'After createDb',data:{dbExists:!!db,dbType:typeof db,dbKeys:db?Object.keys(db):null},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,D'})}).catch(()=>{});
  // #endregion
  const service = new UserService(
    new CategoryRepositoryD1(db),
    new ResourceRepositoryD1(db),
    new ResourceCompletionRepositoryD1(db)
  )

  const data = await service.getUserData(userId)
  return c.json(data)
})
