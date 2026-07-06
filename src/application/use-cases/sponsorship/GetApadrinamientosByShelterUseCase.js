import { ISponsorshipRepository } from '@/domain/repositories/ISponsorshipRepository'

export class GetApadrinamientosByShelterUseCase {
  constructor(repo) {
    if (!(repo instanceof ISponsorshipRepository)) {
      throw new Error('GetApadrinamientosByShelterUseCase: repo must implement ISponsorshipRepository')
    }
    this.repo = repo
  }

  async execute(shelterId) {
    if (!shelterId) throw new Error('ID de refugio es obligatorio.')
    return this.repo.getByShelterId(shelterId)
  }
}
