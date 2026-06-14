import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class GetUsersUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('GetUsersUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute(filters = {}) {
    return this.repo.getUsers(filters)
  }
}
