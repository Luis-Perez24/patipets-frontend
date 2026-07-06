import { IShelterRepository } from '@/domain/repositories/IShelterRepository'

export class CancelShelterRequestUseCase {
  constructor(repo) {
    if (!(repo instanceof IShelterRepository)) {
      throw new Error('CancelShelterRequestUseCase: repo must implement IShelterRepository')
    }
    this.repo = repo
  }
  async execute(id, motivo) {
    if (!id) throw new Error('ID de solicitud es obligatorio.')
    return this.repo.cancelRequest(id, motivo)
  }
}
