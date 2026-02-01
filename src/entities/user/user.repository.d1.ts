import { and, eq, isNull } from 'drizzle-orm'
import { createDb } from '../../db/drizzle'
import { users } from '../../db/schema'
import type { UserRepository } from './user.repository'
import type { User } from './user.types'

type Db = ReturnType<typeof createDb>

export class UserRepositoryD1 implements UserRepository {
  constructor(private db: Db) {}

  async ensureExists(userId: string): Promise<void> {
    const existing = await this.db
      .select({ id: users.id, deletedAt: users.deletedAt })
      .from(users)
      .where(eq(users.id, userId))
      .get()

    const now = new Date().toISOString()
    if (!existing) {
      await this.db.insert(users).values({
        id: userId,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      }).run()
      return
    }

    if (existing.deletedAt) {
      await this.db
        .update(users)
        .set({ deletedAt: null, updatedAt: now })
        .where(eq(users.id, userId))
        .run()
    }
  }

  async getById(userId: string): Promise<User | null> {
    const row = await this.db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        imageUrl: users.imageUrl,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(and(eq(users.id, userId), isNull(users.deletedAt)))
      .get()

    return row ?? null
  }
}
