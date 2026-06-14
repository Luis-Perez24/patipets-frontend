export class CreateAnimalUseCase {
  constructor(animalRepository) {
    this.animalRepository = animalRepository
  }

  async execute(data) {
    if (!data.name || !data.species || !data.breed) {
      throw new Error('Nombre, especie y raza son obligatorios.')
    }
    return this.animalRepository.create(data)
  }
}
