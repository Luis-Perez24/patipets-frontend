export class DeleteAnimalUseCase {
  constructor(animalRepository) {
    this.animalRepository = animalRepository
  }

  async execute(shelterId, id) {
    if (!id) throw new Error('ID de animal es obligatorio.')
    if (!shelterId) throw new Error('ID del refugio es obligatorio.')
    const deleted = await this.animalRepository.delete(shelterId, id)
    if (!deleted) throw new Error('Animal no encontrado.')
    return true
  }
}
