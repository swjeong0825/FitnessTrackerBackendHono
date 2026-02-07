import { Hono } from 'hono'
import { createClerkClient } from '@clerk/backend'
import type { Bindings, Variables } from '../../types'
import { createDb } from '../../db/drizzle'
import { ensurePathUserMatchesAuth } from '../../middleware/auth'
import { InitializationRepositoryD1 } from './initialization.repository.d1'
import { InitializationService } from './initialization.service'
import { UserRepositoryD1 } from '../user/user.repository.d1'

type Env = { Bindings: Bindings; Variables: Variables }

export const initializationRouter = new Hono<Env>()

initializationRouter.use('/users/:userId/initialize', ensurePathUserMatchesAuth)

/**
 * POST /users/:userId/initialize
 * 
 * Initialize a new user with default categories and resources
 * This is idempotent - calling it multiple times is safe
 * Fetches user information from Clerk if creating a new user
 */
initializationRouter.post('/users/:userId/initialize', async (c) => {
  const userId = c.req.param('userId')
  const db = createDb(c.env.DB)
  
  const service = new InitializationService(
    new InitializationRepositoryD1(db),
    new UserRepositoryD1(db)
  )

  // Fetch user info from Clerk
  let userInfo: {
    id: string
    email?: string
    firstName?: string | null
    lastName?: string | null
    imageUrl?: string
  } = { id: userId }
  
  try {
    const clerk = createClerkClient({ secretKey: c.env.CLERK_SECRET_KEY })
    const clerkUser = await clerk.users.getUser(userId)
    
    userInfo = {
      id: userId,
      email: clerkUser.emailAddresses[0]?.emailAddress,
      firstName: clerkUser.firstName,
      lastName: clerkUser.lastName,
      imageUrl: clerkUser.imageUrl,
    }
    console.log('[InitializationRouter] Fetched user info from Clerk:', userInfo)
  } catch (error) {
    console.error('[InitializationRouter] Failed to fetch user from Clerk:', error)
    // Continue with just the userId - don't fail initialization
  }

  const result = await service.initializeUser(userInfo)
  
  return c.json({
    success: true,
    alreadyInitialized: !result.initialized,
    categoriesCreated: result.categoriesCreated,
    resourcesCreated: result.resourcesCreated,
  }, result.initialized ? 201 : 200)
})

/**
 * GET /users/:userId/initialize/status
 * 
 * Check if a user needs initialization
 */
initializationRouter.get('/users/:userId/initialize/status', async (c) => {
  const userId = c.req.param('userId')
  const db = createDb(c.env.DB)
  
  const service = new InitializationService(
    new InitializationRepositoryD1(db),
    new UserRepositoryD1(db)
  )

  const needsInit = await service.needsInitialization(userId)
  
  return c.json({
    needsInitialization: needsInit,
  })
})
