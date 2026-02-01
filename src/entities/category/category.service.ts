import { z } from 'zod'
import { AppError } from '../../errors/AppError'
import { ERROR_CODES } from '../../errors/errorCodes'
import type { UserRepository } from '../user/user.repository'
import type { ResourceRepository } from '../resource/resource.repository'
import type { ResourceCompletionRepository } from '../resourceCompletion/resourceCompletion.repository'
import type { CategoryRepository } from './category.repository'
import type { Category, CategoryCreateInput, CategoryUpdateInput } from './category.types'

const createSchema = z.object({
  name: z.string().min(1, 'Name is required'),
})

const updateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
})

export class CategoryService {
  constructor(
    private categoryRepo: CategoryRepository,
    private resourceRepo: ResourceRepository,
    private completionRepo: ResourceCompletionRepository,
    private userRepo: UserRepository
  ) {}

  async list(userId: string): Promise<Category[]> {
    return this.categoryRepo.listByUser(userId)
  }

  async create(userId: string, payload: CategoryCreateInput): Promise<Category> {
    const data = createSchema.parse(payload)
    await this.userRepo.ensureExists(userId)
    return this.categoryRepo.create(userId, data)
  }

  async update(
    userId: string,
    categoryId: string,
    payload: CategoryUpdateInput
  ): Promise<Category> {
    const data = updateSchema.parse(payload)
    await this.userRepo.ensureExists(userId)
    const updated = await this.categoryRepo.update(userId, categoryId, data)
    if (!updated) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Category not found')
    }
    return updated
  }

  async remove(userId: string, categoryId: string): Promise<void> {
    await this.userRepo.ensureExists(userId)
    
    // First, get all resources under this category
    const resources = await this.resourceRepo.listByCategoryId(userId, categoryId)
    const resourceIds = resources.map(r => r.id)
    
    // Delete all resource completions for resources under this category
    if (resourceIds.length > 0) {
      await this.completionRepo.softDeleteByResourceIds(userId, resourceIds)
    }
    
    // Delete all resources under this category
    await this.resourceRepo.softDeleteByCategoryId(userId, categoryId)
    
    // Finally, delete the category itself
    const removed = await this.categoryRepo.softDelete(userId, categoryId)
    if (!removed) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Category not found')
    }
  }
}
