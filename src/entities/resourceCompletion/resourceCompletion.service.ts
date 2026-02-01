import { z } from 'zod'
import { AppError } from '../../errors/AppError'
import { ERROR_CODES } from '../../errors/errorCodes'
import type { UserRepository } from '../user/user.repository'
import type { ResourceRepository } from '../resource/resource.repository'
import type { ResourceCompletionRepository } from './resourceCompletion.repository'
import type {
  ResourceCompletion,
  ResourceCompletionCreateInput,
} from './resourceCompletion.types'

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')

const listSchema = z
  .object({
    startDate: dateSchema,
    endDate: dateSchema,
  })
  .refine((data) => data.startDate <= data.endDate, {
    message: 'startDate must be before or equal to endDate',
    path: ['startDate'],
  })

const createSchema = z.object({
  resourceId: z.string().min(1, 'resourceId is required'),
  date: dateSchema,
})

export class ResourceCompletionService {
  constructor(
    private completionRepo: ResourceCompletionRepository,
    private resourceRepo: ResourceRepository,
    private userRepo: UserRepository
  ) {}

  async list(userId: string, startDate: string, endDate: string): Promise<ResourceCompletion[]> {
    const data = listSchema.parse({ startDate, endDate })
    return this.completionRepo.listByUserAndDateRange(userId, data.startDate, data.endDate)
  }

  async create(
    userId: string,
    payload: ResourceCompletionCreateInput
  ): Promise<ResourceCompletion> {
    const data = createSchema.parse(payload)
    await this.userRepo.ensureExists(userId)
    const resource = await this.resourceRepo.getById(userId, data.resourceId)
    if (!resource) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Resource not found')
    }
    const existing = await this.completionRepo.findActiveByUserResourceDate(
      userId,
      data.resourceId,
      data.date
    )
    if (existing) {
      throw new AppError(409, ERROR_CODES.CONFLICT, 'Completion already exists for date')
    }
    return this.completionRepo.create(userId, data)
  }

  async remove(userId: string, completionId: string): Promise<void> {
    await this.userRepo.ensureExists(userId)
    const removed = await this.completionRepo.softDeleteById(userId, completionId)
    if (!removed) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Completion not found')
    }
  }
}
