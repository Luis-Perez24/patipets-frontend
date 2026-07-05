import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class GetAllRefugiosUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('GetAllRefugiosUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute(filters = {}) {
    return this.repo.getAllRefugios(filters)
  }
}
