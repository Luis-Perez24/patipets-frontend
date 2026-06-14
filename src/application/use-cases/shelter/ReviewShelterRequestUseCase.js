import { IShelterRepository } from '@/domain/repositories/IShelterRepository'

export class ReviewShelterRequestUseCase {
  constructor(repo) {
    if (!(repo instanceof IShelterRepository)) {
      throw new Error('ReviewShelterRequestUseCase: repo must implement IShelterRepository')
    }
    this.repo = repo
  }

  async approve(id) {
    if (!id) throw new Error('ID de solicitud es obligatorio')
    return this.repo.approveRequest(id)
  }

  async reject(id) {
    if (!id) throw new Error('ID de solicitud es obligatorio')
    return this.repo.rejectRequest(id)
  }
}
