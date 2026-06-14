export class ResolveAlertUseCase {
  constructor(alertRepository) {
    this.alertRepository = alertRepository
  }

  async execute(id) {
    if (!id) throw new Error('El ID de la alerta es obligatorio')
    return this.alertRepository.resolve(id)
  }
}
