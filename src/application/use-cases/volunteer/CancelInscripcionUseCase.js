import { IVolunteerRepository } from '@/domain/repositories/IVolunteerRepository'

export class CancelInscripcionUseCase {
  constructor(repo) {
    if (!(repo instanceof IVolunteerRepository)) {
      throw new Error('CancelInscripcionUseCase: repo must implement IVolunteerRepository')
    }
    this.repo = repo
  }

  async execute(inscriptionId, motivo) {
    if (!inscriptionId) throw new Error('ID de inscripción es obligatorio.')
    return this.repo.cancel(inscriptionId, motivo)
  }
}
