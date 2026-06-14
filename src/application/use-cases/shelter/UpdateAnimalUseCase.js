export class UpdateAnimalUseCase {
  constructor(animalRepository) {
    this.animalRepository = animalRepository
  }

  async execute(id, data) {
    if (!id) throw new Error('ID de animal es obligatorio.')
    const updated = await this.animalRepository.update(id, data)
    if (!updated) throw new Error('Animal no encontrado.')
    return updated
  }
}
