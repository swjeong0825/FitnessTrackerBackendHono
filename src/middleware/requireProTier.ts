import { createMiddleware } from 'hono/factory'
import { and, desc, eq, gt, isNull, or } from 'drizzle-orm'
import type { Bindings, Variables } from '../types'
import { AppError } from '../errors/AppError'
import { ERROR_CODES } from '../errors/errorCodes'
import { createDb } from '../db/drizzle'
import { userEntitlements } from '../db/schema'

/**
 * Middleware to check if the authenticated user has an active "pro" tier entitlement
 */
export const requireProTier = createMiddleware<{ Bindings: Bindings; Variables: Variables }>(
  async (c, next) => {
    const auth = c.get('auth')
    
    if (!auth?.userId) {
      throw new AppError(401, ERROR_CODES.AUTHENTICATION_ERROR, 'User not authenticated')
    }

    // Create Drizzle DB instance
    const db = createDb(c.env.DB)
    
    // Query the user_entitlements table
    const currentTimestamp = Math.floor(Date.now() / 1000)
    const result = await db
      .select({
        tier: userEntitlements.tier,
        status: userEntitlements.status,
        expiresAt: userEntitlements.expiresAt,
      })
      .from(userEntitlements)
      .where(
        and(
          eq(userEntitlements.userId, auth.userId),
          eq(userEntitlements.status, 'active'),
          or(
            isNull(userEntitlements.expiresAt),
            gt(userEntitlements.expiresAt, currentTimestamp)
          )
        )
      )
      .orderBy(desc(userEntitlements.updatedAt))
      .limit(1)
      .get()

    // Check if user has pro tier
    if (!result || result.tier !== 'pro') {
      throw new AppError(
        403,
        ERROR_CODES.AUTHORIZATION_ERROR,
        'Pro tier subscription required to access this resource'
      )
    }

    await next()
  }
)
