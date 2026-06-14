export class GetAlertsByShelterUseCase {
  constructor(alertRepository) {
    this.alertRepository = alertRepository
  }

  async execute(shelterId) {
    if (!shelterId) throw new Error('El ID del refugio es obligatorio')
    return this.alertRepository.getByShelterId(shelterId)
  }
}
