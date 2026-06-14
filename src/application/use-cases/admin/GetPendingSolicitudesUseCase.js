import { IShelterRepository } from '@/domain/repositories/IShelterRepository'

export class GetPendingSolicitudesUseCase {
  constructor(repo) {
    if (!(repo instanceof IShelterRepository)) {
      throw new Error('GetPendingSolicitudesUseCase: repo must implement IShelterRepository')
    }
    this.repo = repo
  }

  async execute() {
    return this.repo.getPendingSolicitudes()
  }
}
