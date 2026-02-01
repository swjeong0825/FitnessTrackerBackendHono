import type {
  ResourceCompletion,
  ResourceCompletionCreateInput,
} from './resourceCompletion.types'

export interface ResourceCompletionRepository {
  listByUser(userId: string): Promise<ResourceCompletion[]>
  listByUserAndDateRange(
    userId: string,
    startDate: string,
    endDate: string
  ): Promise<ResourceCompletion[]>
  create(userId: string, payload: ResourceCompletionCreateInput): Promise<ResourceCompletion>
  softDeleteById(userId: string, completionId: string): Promise<boolean>
  softDeleteByResourceId(userId: string, resourceId: string): Promise<number>
  softDeleteByResourceIds(userId: string, resourceIds: string[]): Promise<number>
  findActiveByUserResourceDate(
    userId: string,
    resourceId: string,
    date: string
  ): Promise<ResourceCompletion | null>
}
