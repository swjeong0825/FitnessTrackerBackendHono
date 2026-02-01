import type { Category } from '../category/category.types'
import type { Resource } from '../resource/resource.types'
import type { ResourceCompletion } from '../resourceCompletion/resourceCompletion.types'

export type User = {
  id: string
  email?: string | null
  firstName?: string | null
  lastName?: string | null
  imageUrl?: string | null
  createdAt?: string
  updatedAt?: string
}

export type UserData = {
  categories: Category[]
  resources: Resource[]
  resourceCompletions: ResourceCompletion[]
}
