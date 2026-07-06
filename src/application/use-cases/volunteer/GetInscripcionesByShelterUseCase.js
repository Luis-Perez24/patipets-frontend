import { IVolunteerRepository } from '@/domain/repositories/IVolunteerRepository'

export class GetInscripcionesByShelterUseCase {
  constructor(repo) {
    if (!(repo instanceof IVolunteerRepository)) {
      throw new Error('GetInscripcionesByShelterUseCase: repo must implement IVolunteerRepository')
    }
    this.repo = repo
  }

  async execute(shelterId) {
    if (!shelterId) throw new Error('ID de refugio es obligatorio.')
    return this.repo.getInscripcionesByShelter(shelterId)
  }
}
