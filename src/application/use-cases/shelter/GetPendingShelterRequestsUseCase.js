import { IShelterRepository } from '@/domain/repositories/IShelterRepository'

export class GetPendingShelterRequestsUseCase {
  constructor(repo) {
    if (!(repo instanceof IShelterRepository)) {
      throw new Error('GetPendingShelterRequestsUseCase: repo must implement IShelterRepository')
    }
    this.repo = repo
  }

  async execute() {
    return this.repo.getPendingRequests()
  }
}
