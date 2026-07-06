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

export class VolunteerRepository extends IVolunteerRepository {
  async getOpportunities() {
    const raw = await httpClient.get('/alertas/activas?page=0&size=50')
    const list = Array.isArray(raw) ? raw : []
    return list.map(item => new VolunteerOpportunity(mapAlertaToVolunteerOpportunity(item)))
  }

  async getOpportunityById(id) {
    const all = await this.getOpportunities()
    return all.find(o => o.id === id) || null
  }

  async getByShelterId(shelterId) {
    const raw = await httpClient.get(`/alertas/refugio/${shelterId}?tipo=convocatoria`)
    const list = Array.isArray(raw) ? raw : []
    return list.map(item => new VolunteerOpportunity(mapAlertaToVolunteerOpportunity(item)))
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

  async getInscripcionesByShelter(shelterId) {
    const raw = await httpClient.get(`/alertas/refugio/${shelterId}/todas-respuestas`)
    const list = Array.isArray(raw) ? raw : []
    return list.map(item => new VolunteerApplication(mapRespuestaToVolunteerApplication(item)))
  }

  async cancel(inscriptionId, motivo) {
    const result = await httpClient.put(`/alertas/respuestas/${inscriptionId}/cancelar`, { motivo: motivo || '' })
    return new VolunteerApplication(mapRespuestaToVolunteerApplication(result))
  }

  async accept(inscriptionId) {
    const result = await httpClient.put(`/alertas/respuestas/${inscriptionId}/aceptar`, {})
    return new VolunteerApplication(mapRespuestaToVolunteerApplication(result))
  }

  async reject(inscriptionId, motivo) {
    const result = await httpClient.put(`/alertas/respuestas/${inscriptionId}/rechazar`, { motivo: motivo || '' })
    return new VolunteerApplication(mapRespuestaToVolunteerApplication(result))
  }

  async cancelByVolunteer(inscriptionId, motivo) {
    const result = await httpClient.put(`/alertas/respuestas/${inscriptionId}/cancelar-voluntario`, { motivo: motivo || '' })
    return new VolunteerApplication(mapRespuestaToVolunteerApplication(result))
  }
}
