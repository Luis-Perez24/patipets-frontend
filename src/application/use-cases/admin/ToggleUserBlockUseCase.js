export class ToggleUserBlockUseCase {
  constructor(shelterRepository) {
    this.shelterRepository = shelterRepository
  }

  async execute(id, block) {
    if (!id) throw new Error('El ID del usuario es obligatorio')
    if (block) {
      return this.shelterRepository.blockUser(id)
    }
    return this.shelterRepository.unblockUser(id)
  }
}
