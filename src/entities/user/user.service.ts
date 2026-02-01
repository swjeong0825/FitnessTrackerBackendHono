import type { CategoryRepository } from '../category/category.repository'
import type { ResourceRepository } from '../resource/resource.repository'
import type { ResourceCompletionRepository } from '../resourceCompletion/resourceCompletion.repository'
import type { UserData } from './user.types'

export class UserService {
  constructor(
    private categoryRepo: CategoryRepository,
    private resourceRepo: ResourceRepository,
    private completionRepo: ResourceCompletionRepository
  ) {}

  async getUserData(userId: string): Promise<UserData> {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/e586b82b-ac42-4a15-8ab2-e7106ca5f4a5',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'user.service.ts:14',message:'getUserData called',data:{userId,categoryRepoExists:!!this.categoryRepo},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    const [categories, resources, resourceCompletions] = await Promise.all([
      this.categoryRepo.listByUser(userId),
      this.resourceRepo.listByUser(userId),
      this.completionRepo.listByUserAndDateRange(userId, '0000-01-01', '9999-12-31'),
    ])

    return { categories, resources, resourceCompletions }
  }
}
