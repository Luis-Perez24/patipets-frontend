import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class GetUsersPageUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('GetUsersPageUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute(filters = {}) {
    return this.repo.getUsersPage(filters)
  }
}
