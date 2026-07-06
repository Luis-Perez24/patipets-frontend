import { INotificacionRepository } from '@/domain/repositories/INotificacionRepository'

export class MarkAllNotificacionesAsReadUseCase {
  constructor(repo) {
    if (!(repo instanceof INotificacionRepository)) {
      throw new Error('MarkAllNotificacionesAsReadUseCase: repo must implement INotificacionRepository')
    }
    this.repo = repo
  }
  async execute() {
    return this.repo.markAllAsRead()
  }
}
