import type { Category, CategoryCreateInput, CategoryUpdateInput } from './category.types'

export interface CategoryRepository {
  listByUser(userId: string): Promise<Category[]>
  create(userId: string, payload: CategoryCreateInput): Promise<Category>
  update(userId: string, categoryId: string, payload: CategoryUpdateInput): Promise<Category | null>
  softDelete(userId: string, categoryId: string): Promise<boolean>
  getById(userId: string, categoryId: string): Promise<Category | null>
}
