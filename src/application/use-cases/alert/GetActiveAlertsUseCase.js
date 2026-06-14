export class GetActiveAlertsUseCase {
  constructor(alertRepository) {
    this.alertRepository = alertRepository
  }

  async execute() {
    return this.alertRepository.getActiveAlerts()
  }
}
