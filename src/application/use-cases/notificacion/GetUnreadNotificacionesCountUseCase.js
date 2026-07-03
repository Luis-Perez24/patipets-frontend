export class GetUnreadNotificacionesCountUseCase {
  constructor(notificacionRepository) {
    this.notificacionRepository = notificacionRepository
  }

  async execute() {
    return this.notificacionRepository.countUnread()
  }
}
