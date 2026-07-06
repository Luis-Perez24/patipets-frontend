import { IShelterRepository } from '@/domain/repositories/IShelterRepository'

export class UpdateShelterUseCase {
  constructor(repo) {
    if (!(repo instanceof IShelterRepository)) {
      throw new Error('UpdateShelterUseCase: repo must implement IShelterRepository')
    }
    this.repo = repo
  }

  async execute(shelterId, data) {
    if (!shelterId) throw new Error('ID de refugio es obligatorio.')
    return this.repo.update(shelterId, data)
  }
}
