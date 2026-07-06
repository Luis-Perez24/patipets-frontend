import { IAlertRepository } from '@/domain/repositories/IAlertRepository'
import { Alert } from '@/domain/entities/Alert'
import { httpClient } from '@/infrastructure/api/httpClient'
import { mapAlertToBackend, mapAlertFromBackend } from '@/infrastructure/api/mappers'

export class AlertRepository extends IAlertRepository {
  async create(data) {
    const body = mapAlertToBackend(data)
    const result = await httpClient.post('/alertas', body)
    return new Alert(mapAlertFromBackend(result))
  }

  async getByShelterId(shelterId) {
    const data = await httpClient.get(`/alertas/refugio/${shelterId}?tipo=alerta`)
    const list = Array.isArray(data) ? data : []
    return list.map(item => new Alert(mapAlertFromBackend(item)))
  }

  async getActiveAlerts() {
    const data = await httpClient.get('/alertas/activas')
    const list = Array.isArray(data) ? data : (data.contenido ?? data.content ?? [])
    return list.map(item => new Alert(mapAlertFromBackend(item)))
  }

  async resolve(id) {
    const result = await httpClient.put(`/alertas/${id}/resolver`)
    return new Alert(mapAlertFromBackend(result))
  }

  async delete(id) {
    await httpClient.delete(`/alertas/${id}`)
  }
}
