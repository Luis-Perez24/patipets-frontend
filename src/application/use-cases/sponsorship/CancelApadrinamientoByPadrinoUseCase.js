import { ISponsorshipRepository } from '@/domain/repositories/ISponsorshipRepository'

export class CancelApadrinamientoByPadrinoUseCase {
  constructor(repo) {
    if (!(repo instanceof ISponsorshipRepository)) {
      throw new Error('CancelApadrinamientoByPadrinoUseCase: repo must implement ISponsorshipRepository')
    }
    this.repo = repo
  }
  async execute(id, motivo) {
    if (!id) throw new Error('ID de apadrinamiento es obligatorio.')
    return this.repo.cancelByPadrino(id, motivo || null)
  }
}
