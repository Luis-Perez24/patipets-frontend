export class GetDashboardStatsUseCase {
  constructor(shelterRepository) {
    this.shelterRepository = shelterRepository
  }

  async execute() {
    const stats = await this.shelterRepository.getDashboardStats()
    return stats
  }
}
