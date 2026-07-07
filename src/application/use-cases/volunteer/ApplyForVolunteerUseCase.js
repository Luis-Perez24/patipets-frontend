export class ApplyForVolunteerUseCase {
  constructor(volunteerRepository) {
    this.volunteerRepository = volunteerRepository
  }

  async execute(data) {
    if (!data.opportunityId) throw new Error('Falta información de la convocatoria.')
    if (!data.userId) throw new Error('Debes iniciar sesión.')
    return this.volunteerRepository.apply(data)
  }
}
