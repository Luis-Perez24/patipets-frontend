import { IAdoptionRepository } from '@/domain/repositories/IAdoptionRepository'

export class UpdateAdoptionStatusUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdoptionRepository)) {
      throw new Error('UpdateAdoptionStatusUseCase: repo must implement IAdoptionRepository')
    }
    this.repo = repo
  }

  async approve(id) {
    if (!id) throw new Error('ID de la postulación es obligatorio.')
    return this.repo.updateStatus(id, 'aprobada')
  }

  async reject(id) {
    if (!id) throw new Error('ID de la postulación es obligatorio.')
    return this.repo.updateStatus(id, 'rechazada')
  }

  async confirmarEntrega(id) {
    if (!id) throw new Error('ID de la postulación es obligatorio.')
    return this.repo.confirmarEntrega(id)
  }
}
