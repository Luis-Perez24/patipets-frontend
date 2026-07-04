import { IShelterRepository } from '@/domain/repositories/IShelterRepository'

export class GetMyShelterRequestsUseCase {
  constructor(repo) {
    if (!(repo instanceof IShelterRepository)) {
      throw new Error('GetMyShelterRequestsUseCase: repo must implement IShelterRepository')
    }
    this.repo = repo
  }

  async execute() {
    return this.repo.getMyRequests()
  }
}
