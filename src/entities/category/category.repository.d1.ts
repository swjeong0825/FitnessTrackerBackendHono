import { and, eq, isNull } from 'drizzle-orm'
import { createDb } from '../../db/drizzle'
import { categories } from '../../db/schema'
import type { CategoryRepository } from './category.repository'
import type { Category, CategoryCreateInput, CategoryUpdateInput } from './category.types'

type Db = ReturnType<typeof createDb>

export class CategoryRepositoryD1 implements CategoryRepository {
  constructor(private db: Db) {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e586b82b-ac42-4a15-8ab2-e7106ca5f4a5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'category.repository.d1.ts:10',message:'Repository constructor',data:{dbExists:!!db,dbType:typeof db,dbKeys:db?Object.keys(db).slice(0,10):null},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,D'})}).catch(()=>{});
    // #endregion
  }

  async listByUser(userId: string): Promise<Category[]> {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e586b82b-ac42-4a15-8ab2-e7106ca5f4a5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'category.repository.d1.ts:17',message:'Before query execution',data:{userId,dbExists:!!this.db,dbType:typeof this.db,hasSelect:typeof this.db?.select},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,D'})}).catch(()=>{});
    // #endregion
    return this.db
      .select({
        id: categories.id,
        name: categories.name,
        createdAt: categories.createdAt,
        updatedAt: categories.updatedAt,
      })
      .from(categories)
      .where(and(eq(categories.ownerUserId, userId), isNull(categories.deletedAt)))
      .all()
  }

  async create(userId: string, payload: CategoryCreateInput): Promise<Category> {
    const now = new Date().toISOString()
    const id = crypto.randomUUID()
    await this.db.insert(categories).values({
      id,
      ownerUserId: userId,
      name: payload.name,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }).run()

    return { id, name: payload.name, createdAt: now, updatedAt: now }
  }

  async update(
    userId: string,
    categoryId: string,
    payload: CategoryUpdateInput
  ): Promise<Category | null> {
    const now = new Date().toISOString()
    const result = await this.db
      .update(categories)
      .set({ name: payload.name, updatedAt: now })
      .where(
        and(
          eq(categories.id, categoryId),
          eq(categories.ownerUserId, userId),
          isNull(categories.deletedAt)
        )
      )
      .run()

    if ((result.meta?.changes ?? 0) === 0) {
      return null
    }

    return this.getById(userId, categoryId)
  }

  async softDelete(userId: string, categoryId: string): Promise<boolean> {
    const now = new Date().toISOString()
    const result = await this.db
      .update(categories)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(categories.id, categoryId),
          eq(categories.ownerUserId, userId),
          isNull(categories.deletedAt)
        )
      )
      .run()

    return (result.meta?.changes ?? 0) > 0
  }

  async getById(userId: string, categoryId: string): Promise<Category | null> {
    const row = await this.db
      .select({
        id: categories.id,
        name: categories.name,
        createdAt: categories.createdAt,
        updatedAt: categories.updatedAt,
      })
      .from(categories)
      .where(
        and(
          eq(categories.id, categoryId),
          eq(categories.ownerUserId, userId),
          isNull(categories.deletedAt)
        )
      )
      .get()

    return row ?? null
  }
}
