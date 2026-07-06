import { IVolunteerRepository } from '@/domain/repositories/IVolunteerRepository'

export class AcceptInscripcionUseCase {
  constructor(repo) {
    if (!(repo instanceof IVolunteerRepository)) {
      throw new Error('AcceptInscripcionUseCase: repo must implement IVolunteerRepository')
    }
    this.repo = repo
  }
  async execute(id) {
    if (!id) throw new Error('ID de inscripción es obligatorio.')
    return this.repo.accept(id)
  }
}
