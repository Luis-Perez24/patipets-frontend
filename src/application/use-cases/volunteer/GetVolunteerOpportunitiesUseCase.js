export class GetVolunteerOpportunitiesUseCase {
  constructor(volunteerRepository) {
    this.volunteerRepository = volunteerRepository
  }

  async execute() {
    return this.volunteerRepository.getOpportunities()
  }
}
