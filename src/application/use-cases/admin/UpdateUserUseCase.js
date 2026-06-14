import { IAdminRepository } from '@/domain/repositories/IAdminRepository'

export class UpdateUserUseCase {
  constructor(repo) {
    if (!(repo instanceof IAdminRepository)) {
      throw new Error('UpdateUserUseCase: repo must implement IAdminRepository')
    }
    this.repo = repo
  }

  async execute(id, data) {
    if (!id) throw new Error('El ID del usuario es obligatorio')
    if (!data || Object.keys(data).length === 0) throw new Error('No hay datos para actualizar')
    return this.repo.updateUser(id, data)
  }
}
