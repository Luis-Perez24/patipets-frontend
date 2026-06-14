export class DeleteAnimalUseCase {
  constructor(animalRepository) {
    this.animalRepository = animalRepository
  }

  async execute(id) {
    if (!id) throw new Error('ID de animal es obligatorio.')
    const deleted = await this.animalRepository.delete(id)
    if (!deleted) throw new Error('Animal no encontrado.')
    return true
  }
}
