import { IVolunteerRepository } from '@/domain/repositories/IVolunteerRepository'
import { VolunteerOpportunity } from '@/domain/entities/VolunteerOpportunity'
import { VolunteerApplication } from '@/domain/entities/VolunteerApplication'
import { httpClient } from '@/infrastructure/api/httpClient'
import {
  mapAlertaToVolunteerOpportunity,
  mapVolunteerOpportunityToAlerta,
  mapRespuestaToVolunteerApplication,
  mapApplicationToRespuesta,
} from '@/infrastructure/api/mappers'

function isVolunteerAlerta(item) {
  return item.tipoAyuda != null && item.tipoAyuda !== ''
}

export class VolunteerRepository extends IVolunteerRepository {
  async getOpportunities() {
    const raw = await httpClient.get('/alertas/activas?page=0&size=50')
    const list = Array.isArray(raw) ? raw : []
    return list
      .filter(isVolunteerAlerta)
      .map(item => new VolunteerOpportunity(mapAlertaToVolunteerOpportunity(item)))
  }

  async getOpportunityById(id) {
    const all = await this.getOpportunities()
    return all.find(o => o.id === id) || null
  }

  async getByShelterId(shelterId) {
    const raw = await httpClient.get(`/alertas/refugio/${shelterId}`)
    const list = Array.isArray(raw) ? raw : []
    return list
      .filter(isVolunteerAlerta)
      .map(item => new VolunteerOpportunity(mapAlertaToVolunteerOpportunity(item)))
  }

  async createOpportunity(data) {
    const body = mapVolunteerOpportunityToAlerta(data)
    const result = await httpClient.post('/alertas', body)
    return new VolunteerOpportunity(mapAlertaToVolunteerOpportunity(result))
  }

  async apply(data) {
    const body = mapApplicationToRespuesta(data)
    const result = await httpClient.post(`/alertas/${data.opportunityId}/responder`, body)
    return new VolunteerApplication(mapRespuestaToVolunteerApplication(result))
  }

  async getByUserId(userId) {
    const raw = await httpClient.get('/alertas/mis-respuestas')
    const list = Array.isArray(raw) ? raw : []
    return list.map(item => new VolunteerApplication(mapRespuestaToVolunteerApplication(item)))
  }
}
