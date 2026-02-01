import { and, eq, isNull } from 'drizzle-orm'
import { createDb } from '../../db/drizzle'
import { resources } from '../../db/schema'
import type { ResourceRepository } from './resource.repository'
import type { Resource, ResourceCreateInput, ResourceUpdateInput } from './resource.types'

type Db = ReturnType<typeof createDb>

export class ResourceRepositoryD1 implements ResourceRepository {
  constructor(private db: Db) {}

  async listByUser(userId: string): Promise<Resource[]> {
    return this.db
      .select({
        id: resources.id,
        categoryId: resources.categoryId,
        title: resources.title,
        url: resources.url,
        status: resources.status,
        createdAt: resources.createdAt,
        updatedAt: resources.updatedAt,
        targetResourceCompletionCount: resources.targetResourceCompletionCount,
        expirationDays: resources.expirationDays,
      })
      .from(resources)
      .where(and(eq(resources.ownerUserId, userId), isNull(resources.deletedAt)))
      .all()
  }

  async create(userId: string, payload: ResourceCreateInput): Promise<Resource> {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    await this.db.insert(resources).values({
      id,
      ownerUserId: userId,
      categoryId: payload.categoryId,
      title: payload.title,
      url: payload.url,
      status: payload.status,
      targetResourceCompletionCount: payload.targetResourceCompletionCount ?? null,
      expirationDays: payload.expirationDays ?? null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }).run()

    return {
      id,
      categoryId: payload.categoryId,
      title: payload.title,
      url: payload.url,
      status: payload.status,
      createdAt: now,
      updatedAt: now,
      targetResourceCompletionCount: payload.targetResourceCompletionCount ?? null,
      expirationDays: payload.expirationDays ?? null,
    }
  }

  async update(
    userId: string,
    resourceId: string,
    payload: ResourceUpdateInput
  ): Promise<Resource | null> {
    const now = new Date().toISOString()
    const updates: Partial<typeof resources.$inferInsert> = { updatedAt: now }
    if (payload.title !== undefined) updates.title = payload.title
    if (payload.url !== undefined) updates.url = payload.url
    if (payload.status !== undefined) updates.status = payload.status
    if (payload.targetResourceCompletionCount !== undefined) {
      updates.targetResourceCompletionCount = payload.targetResourceCompletionCount
    }
    if (payload.expirationDays !== undefined) {
      updates.expirationDays = payload.expirationDays
    }

    const result = await this.db
      .update(resources)
      .set(updates)
      .where(
        and(
          eq(resources.id, resourceId),
          eq(resources.ownerUserId, userId),
          isNull(resources.deletedAt)
        )
      )
      .run()

    if ((result.meta?.changes ?? 0) === 0) {
      return null
    }

    const row = await this.db
      .select({
        id: resources.id,
        categoryId: resources.categoryId,
        title: resources.title,
        url: resources.url,
        status: resources.status,
        createdAt: resources.createdAt,
        updatedAt: resources.updatedAt,
        targetResourceCompletionCount: resources.targetResourceCompletionCount,
        expirationDays: resources.expirationDays,
      })
      .from(resources)
      .where(
        and(eq(resources.id, resourceId), eq(resources.ownerUserId, userId), isNull(resources.deletedAt))
      )
      .get()

    return row ?? null
  }

  async softDelete(userId: string, resourceId: string): Promise<boolean> {
    const now = new Date().toISOString()
    const result = await this.db
      .update(resources)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(resources.id, resourceId),
          eq(resources.ownerUserId, userId),
          isNull(resources.deletedAt)
        )
      )
      .run()

    return (result.meta?.changes ?? 0) > 0
  }

  async softDeleteByCategoryId(userId: string, categoryId: string): Promise<number> {
    const now = new Date().toISOString()
    const result = await this.db
      .update(resources)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(resources.categoryId, categoryId),
          eq(resources.ownerUserId, userId),
          isNull(resources.deletedAt)
        )
      )
      .run()

    return result.meta?.changes ?? 0
  }

  async listByCategoryId(userId: string, categoryId: string): Promise<Resource[]> {
    return this.db
      .select({
        id: resources.id,
        categoryId: resources.categoryId,
        title: resources.title,
        url: resources.url,
        status: resources.status,
        createdAt: resources.createdAt,
        updatedAt: resources.updatedAt,
        targetResourceCompletionCount: resources.targetResourceCompletionCount,
        expirationDays: resources.expirationDays,
      })
      .from(resources)
      .where(
        and(
          eq(resources.categoryId, categoryId),
          eq(resources.ownerUserId, userId),
          isNull(resources.deletedAt)
        )
      )
      .all()
  }

  async getById(userId: string, resourceId: string): Promise<Resource | null> {
    const row = await this.db
      .select({
        id: resources.id,
        categoryId: resources.categoryId,
        title: resources.title,
        url: resources.url,
        status: resources.status,
        createdAt: resources.createdAt,
        updatedAt: resources.updatedAt,
        targetResourceCompletionCount: resources.targetResourceCompletionCount,
        expirationDays: resources.expirationDays,
      })
      .from(resources)
      .where(
        and(
          eq(resources.id, resourceId),
          eq(resources.ownerUserId, userId),
          isNull(resources.deletedAt)
        )
      )
      .get()

    return row ?? null
  }
}
