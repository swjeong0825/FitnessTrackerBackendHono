import { z } from 'zod'
import { AppError } from '../../errors/AppError'
import { ERROR_CODES } from '../../errors/errorCodes'
import type { CategoryRepository } from '../category/category.repository'
import type { UserRepository } from '../user/user.repository'
import type { ResourceCompletionRepository } from '../resourceCompletion/resourceCompletion.repository'
import type { ResourceRepository } from './resource.repository'
import type {
  Resource,
  ResourceCreateInput,
  ResourceUpdateInput,
  ResourceWithCompletions,
} from './resource.types'

const statusSchema = z.enum(['ongoing', 'completed', 'incomplete'])

const createSchema = z.object({
  categoryId: z.string().min(1, 'categoryId is required'),
  title: z.string().min(1, 'title is required'),
  url: z.string().min(1, 'url is required'),
  status: statusSchema,
  targetResourceCompletionCount: z.number().int().nonnegative().optional().nullable(),
  expirationDays: z.number().int().nonnegative().optional().nullable(),
})

const updateSchema = z
  .object({
    title: z.string().min(1).optional(),
    url: z.string().min(1).optional(),
    status: statusSchema.optional(),
    targetResourceCompletionCount: z.number().int().nonnegative().optional().nullable(),
    expirationDays: z.number().int().nonnegative().optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  })

export class ResourceService {
  constructor(
    private resourceRepo: ResourceRepository,
    private completionRepo: ResourceCompletionRepository,
    private categoryRepo: CategoryRepository,
    private userRepo: UserRepository
  ) {}

  async list(userId: string): Promise<Resource[]> {
    return this.resourceRepo.listByUser(userId)
  }

  async listWithCompletions(userId: string): Promise<ResourceWithCompletions[]> {
    const [resources, completions] = await Promise.all([
      this.resourceRepo.listByUser(userId),
      this.completionRepo.listByUser(userId),
    ])

    const completionsByResourceId = completions.reduce<Record<string, typeof completions>>(
      (acc, completion) => {
        if (!acc[completion.resourceId]) {
          acc[completion.resourceId] = []
        }
        acc[completion.resourceId].push(completion)
        return acc
      },
      {}
    )

    return resources.map((resource) => ({
      ...resource,
      completions: completionsByResourceId[resource.id] ?? [],
    }))
  }

  async create(userId: string, payload: ResourceCreateInput): Promise<Resource> {
    const data = createSchema.parse(payload)
    await this.userRepo.ensureExists(userId)
    const category = await this.categoryRepo.getById(userId, data.categoryId)
    if (!category) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Category not found')
    }
    return this.resourceRepo.create(userId, data)
  }

  async update(
    userId: string,
    resourceId: string,
    payload: ResourceUpdateInput
  ): Promise<Resource> {
    const data = updateSchema.parse(payload)
    await this.userRepo.ensureExists(userId)
    const updated = await this.resourceRepo.update(userId, resourceId, data)
    if (!updated) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Resource not found')
    }
    return updated
  }

  async remove(userId: string, resourceId: string): Promise<void> {
    await this.userRepo.ensureExists(userId)
    
    // First, delete all resource completions for this resource
    await this.completionRepo.softDeleteByResourceId(userId, resourceId)
    
    // Then delete the resource itself
    const removed = await this.resourceRepo.softDelete(userId, resourceId)
    if (!removed) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Resource not found')
    }
  }
}
