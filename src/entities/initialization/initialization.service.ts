import type { InitializationRepository } from './initialization.repository'
import type { UserRepository } from '../user/user.repository'
import type { InitializationResult } from './initialization.types'

export class InitializationService {
  constructor(
    private initRepo: InitializationRepository,
    private userRepo: UserRepository
  ) {}

  /**
   * Initialize a new user with default categories and resources
   * Returns early if user is already initialized
   */
  async initializeUser(userInfo: {
    id: string
    email?: string
    firstName?: string | null
    lastName?: string | null
    imageUrl?: string
  }): Promise<InitializationResult> {
    const userId = userInfo.id
    
    // Ensure user exists in database (create if needed)
    const userExists = await this.userRepo.exists(userId)
    if (!userExists) {
      console.log(`[InitializationService] Creating user record for ${userId}`)
      await this.userRepo.create({
        id: userId,
        email: userInfo.email,
        firstName: userInfo.firstName,
        lastName: userInfo.lastName,
        imageUrl: userInfo.imageUrl,
      })
    }

    // Check if user is already initialized
    const isInitialized = await this.initRepo.isUserInitialized(userId)
    
    if (isInitialized) {
      return {
        initialized: false,
        categoriesCreated: 0,
        resourcesCreated: 0,
      }
    }

    // Get default templates
    const [defaultCats, defaultRes] = await Promise.all([
      this.initRepo.getDefaultCategories(),
      this.initRepo.getDefaultResources(),
    ])


    // Create mapping from default category IDs to new user category IDs
    const categoryIdMap = new Map<string, string>()
    const newCategories = defaultCats.map((cat) => {
      const newId = crypto.randomUUID()
      categoryIdMap.set(cat.id, newId)
      return {
        id: newId,
        name: cat.name,
      }
    })


    // Create resources with mapped category IDs
    const newResources = defaultRes.map((res) => ({
      id: crypto.randomUUID(),
      categoryId: categoryIdMap.get(res.categoryId) ?? res.categoryId,
      title: res.title,
      url: res.url,
      status: res.status,
      targetResourceCompletionCount: res.targetResourceCompletionCount,
      expirationDays: res.expirationDays,
    }))

    // Insert categories first (resources have foreign key to categories)
    await this.initRepo.batchCreateCategories(userId, newCategories)
    
    // Then insert resources (after categories exist)
    await this.initRepo.batchCreateResources(userId, newResources)

    return {
      initialized: true,
      categoriesCreated: newCategories.length,
      resourcesCreated: newResources.length,
    }
  }

  /**
   * Check if a user needs initialization
   */
  async needsInitialization(userId: string): Promise<boolean> {
    return !(await this.initRepo.isUserInitialized(userId))
  }
}
