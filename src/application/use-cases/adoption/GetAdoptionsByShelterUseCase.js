export class GetAdoptionsByShelterUseCase {
  constructor(adoptionRepository) {
    this.adoptionRepository = adoptionRepository
  }

  async execute(shelterId) {
    if (!shelterId) throw new Error('ID del refugio es obligatorio.')
    return this.adoptionRepository.getByShelterId(shelterId)
  }
}
