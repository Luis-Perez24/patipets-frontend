import { IAdminRepository } from '@/domain/repositories/IAdminRepository'
import { httpClient } from '@/infrastructure/api/httpClient'
import {
  mapUserFromAdminBackend,
  mapUserToAdminBackend,
  mapSolicitudFromBackend,
} from '@/infrastructure/api/mappers'

export class AdminRepository extends IAdminRepository {
  async getUsers(filters = {}) {
    const params = new URLSearchParams()
    if (filters.rol) params.set('rol', filters.rol)
    if (filters.search) params.set('q', filters.search)
    if (filters.fecha_desde) params.set('fecha_desde', filters.fecha_desde)
    if (filters.fecha_hasta) params.set('fecha_hasta', filters.fecha_hasta)
    if (filters.page !== undefined) params.set('page', filters.page)
    if (filters.size !== undefined) params.set('size', filters.size)
    const qs = params.toString()
    const data = await httpClient.get(`/admin/usuarios${qs ? `?${qs}` : ''}`)
    const list = Array.isArray(data) ? data : (data.contenido ?? data.content ?? [])
    return list.map(item => mapUserFromAdminBackend(item))
  }

  async getUser(id) {
    const data = await httpClient.get(`/admin/usuarios/${id}`)
    return mapUserFromAdminBackend(data)
  }

  async updateUser(id, data) {
    const body = mapUserToAdminBackend(data)
    const result = await httpClient.put(`/admin/usuarios/${id}`, body)
    return mapUserFromAdminBackend(result)
  }

  async blockUser(id) {
    const result = await httpClient.put(`/admin/usuarios/${id}/bloquear`)
    return mapUserFromAdminBackend(result)
  }

  async unblockUser(id) {
    const result = await httpClient.put(`/admin/usuarios/${id}/desbloquear`)
    return mapUserFromAdminBackend(result)
  }

  async getPendingSolicitudes() {
    const data = await httpClient.get('/admin/solicitudes/pendientes')
    const list = Array.isArray(data) ? data : (data.contenido ?? data.content ?? [])
    return list.map(mapSolicitudFromBackend)
  }
}
