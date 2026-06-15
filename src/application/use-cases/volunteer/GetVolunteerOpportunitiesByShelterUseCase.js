export class GetVolunteerOpportunitiesByShelterUseCase {
  constructor(volunteerRepository) {
    this.volunteerRepository = volunteerRepository
  }

  async execute(shelterId) {
    if (!shelterId) throw new Error('ID del refugio es obligatorio.')
    return this.volunteerRepository.getByShelterId(shelterId)
  }
}
