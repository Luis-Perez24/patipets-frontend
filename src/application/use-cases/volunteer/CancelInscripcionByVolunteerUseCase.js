import { IVolunteerRepository } from '@/domain/repositories/IVolunteerRepository'

export class CancelInscripcionByVolunteerUseCase {
  constructor(repo) {
    if (!(repo instanceof IVolunteerRepository)) {
      throw new Error('CancelInscripcionByVolunteerUseCase: repo must implement IVolunteerRepository')
    }
    this.repo = repo
  }
  async execute(id, motivo) {
    if (!id) throw new Error('ID de inscripción es obligatorio.')
    return this.repo.cancelByVolunteer(id, motivo || null)
  }
}
