export class GetPublicDashboardStatsUseCase {
  constructor(shelterRepository) {
    this.shelterRepository = shelterRepository
  }

  async execute() {
    return this.shelterRepository.getPublicDashboardStats()
  }
}
