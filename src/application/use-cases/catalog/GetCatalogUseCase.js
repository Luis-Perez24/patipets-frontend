export class GetCatalogUseCase {
  constructor(animalRepository) {
    this.animalRepository = animalRepository
  }

  async execute(filters = {}) {
    return this.animalRepository.getAll(filters)
  }
}
