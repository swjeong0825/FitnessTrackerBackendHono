import type { ResourceCompletion } from '../resourceCompletion/resourceCompletion.types'

export type ResourceStatus = 'ongoing' | 'completed' | 'incomplete'

export type Resource = {
  id: string
  categoryId: string
  title: string
  url: string
  status: ResourceStatus
  createdAt?: string
  updatedAt?: string
  targetResourceCompletionCount?: number | null
  expirationDays?: number | null
}

export type ResourceCreateInput = {
  categoryId: string
  title: string
  url: string
  status: ResourceStatus
  targetResourceCompletionCount?: number | null
  expirationDays?: number | null
}

export type ResourceUpdateInput = {
  title?: string
  url?: string
  status?: ResourceStatus
  targetResourceCompletionCount?: number | null
  expirationDays?: number | null
}

export type ResourceWithCompletions = Resource & {
  completions: ResourceCompletion[]
}
