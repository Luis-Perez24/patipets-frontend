export class UpdateUserUseCase {
  constructor(shelterRepository) {
    this.shelterRepository = shelterRepository
  }

  async execute(id, data) {
    if (!id) throw new Error('El ID del usuario es obligatorio')
    if (!data || Object.keys(data).length === 0) throw new Error('No hay datos para actualizar')
    return this.shelterRepository.updateUser(id, data)
  }
}
