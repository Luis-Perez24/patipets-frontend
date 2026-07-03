export class MarkNotificacionAsReadUseCase {
  constructor(notificacionRepository) {
    this.notificacionRepository = notificacionRepository
  }

  async execute(id) {
    if (!id) throw new Error('El ID de la notificación es obligatorio')
    return this.notificacionRepository.markAsRead(id)
  }
}
