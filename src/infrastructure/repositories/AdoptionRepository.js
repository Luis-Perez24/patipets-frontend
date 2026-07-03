import { IAdoptionRepository } from '@/domain/repositories/IAdoptionRepository'
import { Adoption } from '@/domain/entities/Adoption'
import { httpClient } from '@/infrastructure/api/httpClient'
import { mapAdoptionToBackend, mapAdoptionFromBackend } from '@/infrastructure/api/mappers'

export class AdoptionRepository extends IAdoptionRepository {
  async apply(data) {
    const body = mapAdoptionToBackend(data)
    const result = await httpClient.post('/adopcion/solicitar', body)
    return new Adoption(mapAdoptionFromBackend(result))
  }

  async getByUserId(_userId) {
    const data = await httpClient.get('/adopcion/mis-solicitudes')
    const list = Array.isArray(data) ? data : []
    return list.map(item => new Adoption(mapAdoptionFromBackend(item)))
  }

  async getByShelterId(shelterId) {
    const data = await httpClient.get(`/adopcion/refugio/${shelterId}/solicitudes`)
    const list = Array.isArray(data) ? data : []
    return list.map(item => new Adoption(mapAdoptionFromBackend(item)))
  }

  async updateStatus(id, status) {
    const action = status === 'aprobada' ? 'aprobar' : 'rechazar'
    const result = await httpClient.put(`/adopcion/solicitudes/${id}/${action}`)
    return new Adoption(mapAdoptionFromBackend(result))
  }

  async confirmarEntrega(id) {
    const result = await httpClient.put(`/adopcion/solicitudes/${id}/confirmar`)
    return new Adoption(mapAdoptionFromBackend(result))
  }
}
