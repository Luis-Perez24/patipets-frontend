export class GetMyVolunteerApplicationsUseCase {
  constructor(volunteerRepository) {
    this.volunteerRepository = volunteerRepository
  }

  async execute(userId) {
    if (!userId) throw new Error('Se requiere el ID de usuario.')
    return this.volunteerRepository.getByUserId(userId)
  }
}
