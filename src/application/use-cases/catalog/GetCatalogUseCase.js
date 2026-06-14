export class GetCatalogUseCase {
  constructor(animalRepository) {
    this.animalRepository = animalRepository
  }

  async execute(filters = {}, options = {}) {
    return this.animalRepository.getAll(filters, options)
  }
}
