export class GetMyApplicationsUseCase {
  constructor(adoptionRepository) {
    this.adoptionRepository = adoptionRepository
  }

  async execute(userId) {
    if (!userId) throw new Error('Usuario no autenticado.')
    return this.adoptionRepository.getByUserId(userId)
  }
}
