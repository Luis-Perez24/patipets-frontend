import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class GetPendingAdoptionSolicitudesUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('GetPendingAdoptionSolicitudesUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute() {
    return this.repo.getPendingAdoptionSolicitudes()
  }
}
