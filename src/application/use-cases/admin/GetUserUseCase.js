import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class GetUserUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('GetUserUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute(id) {
    if (!id) throw new Error('El ID del usuario es obligatorio')
    return this.repo.getUser(id)
  }
}
