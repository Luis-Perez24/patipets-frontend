import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class GetPendingSolicitudesUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('GetPendingSolicitudesUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute() {
    return this.repo.getPendingSolicitudes()
  }
}
