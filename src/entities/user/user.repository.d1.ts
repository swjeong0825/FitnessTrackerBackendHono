import { eq } from 'drizzle-orm'
import { createDb } from '../../db/drizzle'
import { users } from '../../db/schema'
import type { UserRepository } from './user.repository'
import type { User } from './user.types'

type Db = ReturnType<typeof createDb>

export class UserRepositoryD1 implements UserRepository {
  constructor(private db: Db) {}

  async getById(userId: string): Promise<User | null> {
    const result = await this.db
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
      .where(eq(users.id, userId))
      .get()

    return result ?? null
  }

  async create(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<User> {
    const now = new Date().toISOString()
    
    await this.db
      .insert(users)
      .values({
        id: user.id,
        email: user.email ?? null,
        firstName: user.firstName ?? null,
        lastName: user.lastName ?? null,
        imageUrl: user.imageUrl ?? null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      })
      .run()

    return {
      ...user,
      createdAt: now,
      updatedAt: now,
    }
  }

  async exists(userId: string): Promise<boolean> {
    const result = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)
      .all()

    return result.length > 0
  }

  async ensureExists(userId: string): Promise<void> {
    const userExists = await this.exists(userId)
    if (!userExists) {
      throw new Error(`User ${userId} does not exist`)
    }
  }
}
