import type { User } from './user.types'

export interface UserRepository {
  getById(userId: string): Promise<User | null>
  create(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<User>
  exists(userId: string): Promise<boolean>
  ensureExists(userId: string): Promise<void>
}
