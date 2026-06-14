import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class ToggleUserBlockUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('ToggleUserBlockUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute(id, block) {
    if (!id) throw new Error('El ID del usuario es obligatorio')
    if (block) {
      return this.repo.blockUser(id)
    }
    return this.repo.unblockUser(id)
  }
}
