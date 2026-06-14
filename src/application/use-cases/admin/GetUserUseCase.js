export class GetUserUseCase {
  constructor(shelterRepository) {
    this.shelterRepository = shelterRepository
  }

  async execute(id) {
    if (!id) throw new Error('El ID del usuario es obligatorio')
    return this.shelterRepository.getUser(id)
  }
}
