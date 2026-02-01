import type { User } from './user.types'

export interface UserRepository {
  ensureExists(userId: string): Promise<void>
  getById(userId: string): Promise<User | null>
}
