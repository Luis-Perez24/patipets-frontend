import { ISponsorshipRepository } from '@/domain/repositories/ISponsorshipRepository'

export class CancelApadrinamientoByRefugioUseCase {
  constructor(repo) {
    if (!(repo instanceof ISponsorshipRepository)) {
      throw new Error('CancelApadrinamientoByRefugioUseCase: repo must implement ISponsorshipRepository')
    }
    this.repo = repo
  }

  async execute(apadrinamientoId, motivo) {
    if (!apadrinamientoId) throw new Error('ID de apadrinamiento es obligatorio.')
    return this.repo.cancelByRefugio(apadrinamientoId, motivo)
  }
}
