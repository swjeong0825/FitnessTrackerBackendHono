export interface InitializationRepository {
  /**
   * Check if a user has been initialized (has any categories)
   */
  isUserInitialized(userId: string): Promise<boolean>

  /**
   * Get all default template categories
   */
  getDefaultCategories(): Promise<Array<{
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }>>

  /**
   * Get all default template resources
   */
  getDefaultResources(): Promise<Array<{
    id: string
    categoryId: string
    title: string
    url: string
    status: string
    targetResourceCompletionCount: number
    expirationDays: number | null
    createdAt: string
    updatedAt: string
  }>>

  /**
   * Batch create categories for a user
   */
  batchCreateCategories(
    userId: string,
    categories: Array<{
      id: string
      name: string
    }>
  ): Promise<void>

  /**
   * Batch create resources for a user
   */
  batchCreateResources(
    userId: string,
    resources: Array<{
      id: string
      categoryId: string
      title: string
      url: string
      status: string
      targetResourceCompletionCount: number
      expirationDays: number | null
    }>
  ): Promise<void>
}
