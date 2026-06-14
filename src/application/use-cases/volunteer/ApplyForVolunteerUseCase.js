export class ApplyForVolunteerUseCase {
  constructor(volunteerRepository) {
    this.volunteerRepository = volunteerRepository
  }

  async execute(data) {
    if (!data.opportunityId) throw new Error('Falta información de la convocatoria.')
    if (!data.userId) throw new Error('Debes iniciar sesión.')
    if (!data.helpType) throw new Error('Selecciona un tipo de ayuda.')
    if (!data.availability || !data.availability.trim()) throw new Error('Indica tu disponibilidad.')
    return this.volunteerRepository.apply(data)
  }
}
