import { INotificacionRepository } from '@/domain/repositories/INotificacionRepository'
import { Notificacion } from '@/domain/entities/Notificacion'
import { httpClient } from '@/infrastructure/api/httpClient'
import { mapNotificacionFromBackend } from '@/infrastructure/api/mappers'

export class NotificacionRepository extends INotificacionRepository {
  async getAll(page = 0, size = 10) {
    const data = await httpClient.get(`/notificaciones?page=${page}&size=${size}`)
    const list = Array.isArray(data) ? data : []
    return list.map(item => new Notificacion(mapNotificacionFromBackend(item)))
  }

  async countUnread() {
    const data = await httpClient.get('/notificaciones/no-leidas/count')
    return Number(data ?? 0)
  }

  async markAsRead(id) {
    const result = await httpClient.put(`/notificaciones/${id}/leer`)
    return new Notificacion(mapNotificacionFromBackend(result))
  }

  async markAllAsRead() {
    await httpClient.put('/notificaciones/leer-todas')
    return true
  }
}
