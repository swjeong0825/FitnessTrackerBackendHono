import { createMiddleware } from 'hono/factory'
import { verifyToken } from '@clerk/backend'
import type { Bindings, Variables } from '../types'
import { AppError } from '../errors/AppError'
import { ERROR_CODES } from '../errors/errorCodes'

const getBearerToken = (authHeader: string | null) => {
  if (!authHeader) return null
  const [scheme, token] = authHeader.split(' ')
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null
  return token
}

export const requireAuth = createMiddleware<{ Bindings: Bindings; Variables: Variables }>(
  async (c, next) => {
    const token = getBearerToken(c.req.header('Authorization'))
    if (!token) {
      throw new AppError(401, ERROR_CODES.AUTHENTICATION_ERROR, 'Missing or invalid token')
    }

    try {

      
      let payload
      try {
        payload = await verifyToken(token, { secretKey: c.env.CLERK_SECRET_KEY })
      } catch (verifyError) {
        console.error('❌ [AUTH] verifyToken failed with error:', verifyError)
        throw verifyError
      }
      
      if (!payload?.sub) {
        console.error('❌ [AUTH] Token verified but no sub claim found')
        throw new AppError(401, ERROR_CODES.AUTHENTICATION_ERROR, 'Invalid token')
      }
      
      console.log('✅ [AUTH] Authentication successful for user:', payload.sub)
      c.set('auth', { userId: payload.sub })
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }
      console.error('❌ [AUTH] Final catch block - throwing generic auth error')
      throw new AppError(401, ERROR_CODES.AUTHENTICATION_ERROR, 'Invalid token')
    }

    await next()
  }
)

export const ensurePathUserMatchesAuth = createMiddleware<{
  Bindings: Bindings
  Variables: Variables
}>(async (c, next) => {
  const auth = c.get('auth')
  const userId = c.req.param('userId')
  if (!auth?.userId || auth.userId !== userId) {
    throw new AppError(403, ERROR_CODES.AUTHORIZATION_ERROR, 'UserId does not match token')
  }
  await next()
})
