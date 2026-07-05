import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class GetPendingShelterRequestsUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('GetPendingShelterRequestsUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute() {
    return this.repo.getPendingShelterRequests()
  }
}
