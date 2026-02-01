export type ResourceCompletion = {
  id: string
  resourceId: string
  date: string
  createdAt?: string
  updatedAt?: string
}

export type ResourceCompletionCreateInput = {
  resourceId: string
  date: string
}
