export class GetNotificacionesUseCase {
  constructor(notificacionRepository) {
    this.notificacionRepository = notificacionRepository
  }

  async execute(page = 0, size = 10) {
    return this.notificacionRepository.getAll(page, size)
  }
}
