import { eq, isNull } from 'drizzle-orm'
import { createDb } from '../../db/drizzle'
import { categories, resources, defaultCategories, defaultResources } from '../../db/schema'
import type { InitializationRepository } from './initialization.repository'

type Db = ReturnType<typeof createDb>

export class InitializationRepositoryD1 implements InitializationRepository {
  constructor(private db: Db) {}

  async isUserInitialized(userId: string): Promise<boolean> {
    const result = await this.db
      .select({ count: categories.id })
      .from(categories)
      .where(eq(categories.ownerUserId, userId))
      .limit(1)
      .all()

    return result.length > 0
  }

  async getDefaultCategories() {
    return this.db
      .select({
        id: defaultCategories.id,
        name: defaultCategories.name,
        createdAt: defaultCategories.createdAt,
        updatedAt: defaultCategories.updatedAt,
      })
      .from(defaultCategories)
      .all()
  }

  async getDefaultResources() {
    return this.db
      .select({
        id: defaultResources.id,
        categoryId: defaultResources.categoryId,
        title: defaultResources.title,
        url: defaultResources.url,
        status: defaultResources.status,
        targetResourceCompletionCount: defaultResources.targetResourceCompletionCount,
        expirationDays: defaultResources.expirationDays,
        createdAt: defaultResources.createdAt,
        updatedAt: defaultResources.updatedAt,
      })
      .from(defaultResources)
      .all()
  }

  async batchCreateCategories(
    userId: string,
    categoriesData: Array<{
      id: string
      name: string
    }>
  ): Promise<void> {
    if (categoriesData.length === 0) return

    const now = new Date().toISOString()
    
    await this.db
      .insert(categories)
      .values(
        categoriesData.map((cat) => ({
          id: cat.id,
          ownerUserId: userId,
          name: cat.name,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        }))
      )
      .run()
  }

  async batchCreateResources(
    userId: string,
    resourcesData: Array<{
      id: string
      categoryId: string
      title: string
      url: string
      status: string
      targetResourceCompletionCount: number
      expirationDays: number | null
    }>
  ): Promise<void> {
    if (resourcesData.length === 0) return

    const now = new Date().toISOString()

    await this.db
      .insert(resources)
      .values(
        resourcesData.map((res) => ({
          id: res.id,
          ownerUserId: userId,
          categoryId: res.categoryId,
          title: res.title,
          url: res.url,
          status: res.status,
          targetResourceCompletionCount: res.targetResourceCompletionCount,
          expirationDays: res.expirationDays,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        }))
      )
      .run()
  }
}
