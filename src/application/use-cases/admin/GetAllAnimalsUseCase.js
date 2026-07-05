import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class GetAllAnimalsUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('GetAllAnimalsUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute(filters = {}) {
    return this.repo.getAllAnimals(filters)
  }
}
