import type { Resource, ResourceCreateInput, ResourceUpdateInput } from './resource.types'

export interface ResourceRepository {
  listByUser(userId: string): Promise<Resource[]>
  create(userId: string, payload: ResourceCreateInput): Promise<Resource>
  update(userId: string, resourceId: string, payload: ResourceUpdateInput): Promise<Resource | null>
  softDelete(userId: string, resourceId: string): Promise<boolean>
  softDeleteByCategoryId(userId: string, categoryId: string): Promise<number>
  getById(userId: string, resourceId: string): Promise<Resource | null>
  listByCategoryId(userId: string, categoryId: string): Promise<Resource[]>
}
