export class GetAnimalDetailUseCase {
  constructor(animalRepository) {
    this.animalRepository = animalRepository
  }

  async execute(id) {
    if (!id) throw new Error('Se requiere el ID del animal.')
    return this.animalRepository.getById(id)
  }
}
