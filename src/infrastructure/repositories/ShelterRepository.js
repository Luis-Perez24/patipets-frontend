import { IShelterRepository } from '@/domain/repositories/IShelterRepository'
import { Shelter } from '@/domain/entities/Shelter'
import { ShelterHistorial } from '@/domain/entities/ShelterHistorial'
import { ShelterRequest } from '@/domain/entities/ShelterRequest'
import { httpClient } from '@/infrastructure/api/httpClient'
import {
  mapShelterFromBackend,
  mapShelterRequestToBackend,
  mapShelterRequestFromBackend,
  mapShelterHistorialFromBackend,
  mapDashboardStatsFromBackend,
} from '@/infrastructure/api/mappers'

export class ShelterRepository extends IShelterRepository {
  async getAll() {
    const data = await httpClient.get('/public/refugios/ubicaciones')
    const list = Array.isArray(data) ? data : []
    return list.map(item => new Shelter(mapShelterFromBackend(item)))
  }

  async getById(id) {
    const data = await httpClient.get(`/public/refugios/${id}`)
    return new Shelter(mapShelterFromBackend(data))
  }

  async getHistorial(id) {
    const data = await httpClient.get(`/public/refugios/${id}/historial`)
    return new ShelterHistorial(mapShelterHistorialFromBackend(data))
  }

  async requestShelter(data) {
    const formData = mapShelterRequestToBackend(data)
    const result = await httpClient.requestFormData('POST', '/admin/refugios', formData)
    return new ShelterRequest(mapShelterRequestFromBackend(result))
  }

  async getMyRequests() {
    const data = await httpClient.get('/refugios/mis-solicitudes')
    const list = Array.isArray(data) ? data : []
    return list.map(item => new ShelterRequest(mapShelterRequestFromBackend(item)))
  }

  async getPendingRequests() {
    const data = await httpClient.get('/admin/refugios/pendientes')
    const list = Array.isArray(data) ? data : []
    return list.map(item => new ShelterRequest(mapShelterRequestFromBackend(item)))
  }

  async approveRequest(id) {
    const result = await httpClient.put(`/admin/refugios/${id}/aprobar`)
    return new ShelterRequest(mapShelterRequestFromBackend(result))
  }

  async rejectRequest(id) {
    const result = await httpClient.put(`/admin/refugios/${id}/rechazar`)
    return new ShelterRequest(mapShelterRequestFromBackend(result))
  }

  async getDashboardStats() {
    const data = await httpClient.get('/admin/dashboard/estadisticas')
    return mapDashboardStatsFromBackend(data)
  }

  async getPublicDashboardStats() {
    const data = await httpClient.get('/public/dashboard/estadisticas')
    return mapDashboardStatsFromBackend(data)
  }
}
