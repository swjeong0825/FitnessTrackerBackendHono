import { and, eq, gte, isNull, lte } from 'drizzle-orm'
import { createDb } from '../../db/drizzle'
import { resourceCompletions } from '../../db/schema'
import type { ResourceCompletionRepository } from './resourceCompletion.repository'
import type {
  ResourceCompletion,
  ResourceCompletionCreateInput,
} from './resourceCompletion.types'

type Db = ReturnType<typeof createDb>

export class ResourceCompletionRepositoryD1 implements ResourceCompletionRepository {
  constructor(private db: Db) {}

  async listByUser(userId: string): Promise<ResourceCompletion[]> {
    return this.db
      .select({
        id: resourceCompletions.id,
        resourceId: resourceCompletions.resourceId,
        date: resourceCompletions.date,
        createdAt: resourceCompletions.createdAt,
        updatedAt: resourceCompletions.updatedAt,
      })
      .from(resourceCompletions)
      .where(and(eq(resourceCompletions.ownerUserId, userId), isNull(resourceCompletions.deletedAt)))
      .all()
  }

  async listByUserAndDateRange(
    userId: string,
    startDate: string,
    endDate: string
  ): Promise<ResourceCompletion[]> {
    return this.db
      .select({
        id: resourceCompletions.id,
        resourceId: resourceCompletions.resourceId,
        date: resourceCompletions.date,
        createdAt: resourceCompletions.createdAt,
        updatedAt: resourceCompletions.updatedAt,
      })
      .from(resourceCompletions)
      .where(
        and(
          eq(resourceCompletions.ownerUserId, userId),
          gte(resourceCompletions.date, startDate),
          lte(resourceCompletions.date, endDate),
          isNull(resourceCompletions.deletedAt)
        )
      )
      .all()
  }

  async create(
    userId: string,
    payload: ResourceCompletionCreateInput
  ): Promise<ResourceCompletion> {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    await this.db.insert(resourceCompletions).values({
      id,
      ownerUserId: userId,
      resourceId: payload.resourceId,
      date: payload.date,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }).run()

    return {
      id,
      resourceId: payload.resourceId,
      date: payload.date,
      createdAt: now,
      updatedAt: now,
    }
  }

  async softDeleteById(userId: string, completionId: string): Promise<boolean> {
    const now = new Date().toISOString()
    const result = await this.db
      .update(resourceCompletions)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(resourceCompletions.id, completionId),
          eq(resourceCompletions.ownerUserId, userId),
          isNull(resourceCompletions.deletedAt)
        )
      )
      .run()

    return (result.meta?.changes ?? 0) > 0
  }

  async softDeleteByResourceId(userId: string, resourceId: string): Promise<number> {
    const now = new Date().toISOString()
    const result = await this.db
      .update(resourceCompletions)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(resourceCompletions.resourceId, resourceId),
          eq(resourceCompletions.ownerUserId, userId),
          isNull(resourceCompletions.deletedAt)
        )
      )
      .run()

    return result.meta?.changes ?? 0
  }

  async softDeleteByResourceIds(userId: string, resourceIds: string[]): Promise<number> {
    if (resourceIds.length === 0) return 0
    
    const now = new Date().toISOString()
    let totalDeleted = 0
    
    // SQLite doesn't support IN with drizzle-orm easily in update, so we batch delete
    for (const resourceId of resourceIds) {
      const result = await this.db
        .update(resourceCompletions)
        .set({ deletedAt: now, updatedAt: now })
        .where(
          and(
            eq(resourceCompletions.resourceId, resourceId),
            eq(resourceCompletions.ownerUserId, userId),
            isNull(resourceCompletions.deletedAt)
          )
        )
        .run()
      
      totalDeleted += result.meta?.changes ?? 0
    }
    
    return totalDeleted
  }

  async findActiveByUserResourceDate(
    userId: string,
    resourceId: string,
    date: string
  ): Promise<ResourceCompletion | null> {
    const row = await this.db
      .select({
        id: resourceCompletions.id,
        resourceId: resourceCompletions.resourceId,
        date: resourceCompletions.date,
        createdAt: resourceCompletions.createdAt,
        updatedAt: resourceCompletions.updatedAt,
      })
      .from(resourceCompletions)
      .where(
        and(
          eq(resourceCompletions.ownerUserId, userId),
          eq(resourceCompletions.resourceId, resourceId),
          eq(resourceCompletions.date, date),
          isNull(resourceCompletions.deletedAt)
        )
      )
      .get()

    return row ?? null
  }
}
