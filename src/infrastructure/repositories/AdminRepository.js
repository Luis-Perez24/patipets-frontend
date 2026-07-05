import { IAdminRepository } from '@/domain/repositories/IAdminRepository'
import { httpClient } from '@/infrastructure/api/httpClient'
import {
  mapUserFromAdminBackend,
  mapUserToAdminBackend,
  mapSolicitudFromBackend,
  mapShelterRequestFromBackend,
  mapAdoptionSolicitudFromBackend,
  mapAnimalFromBackend,
  mapRefugioFromAdminBackend,
} from '@/infrastructure/api/mappers'

export class AdminRepository extends IAdminRepository {
  async getUsers(filters = {}) {
    const params = new URLSearchParams()
    if (filters.rol) params.set('rol', filters.rol)
    if (filters.fecha_desde) params.set('fecha_desde', filters.fecha_desde)
    if (filters.fecha_hasta) params.set('fecha_hasta', filters.fecha_hasta)
    if (filters.page !== undefined) params.set('page', filters.page)
    if (filters.size !== undefined) params.set('size', filters.size)
    const qs = params.toString()
    const data = await httpClient.get(`/admin/usuarios${qs ? `?${qs}` : ''}`)
    const list = Array.isArray(data) ? data : (data.contenido ?? data.content ?? [])
    return list.map(item => mapUserFromAdminBackend(item))
  }

  async getUsersPage(filters = {}) {
    const params = new URLSearchParams()
    if (filters.rol) params.set('rol', filters.rol)
    if (filters.fecha_desde) params.set('fecha_desde', filters.fecha_desde)
    if (filters.fecha_hasta) params.set('fecha_hasta', filters.fecha_hasta)
    if (filters.page !== undefined) params.set('page', filters.page)
    if (filters.size !== undefined) params.set('size', filters.size)
    const qs = params.toString()
    const raw = await httpClient.get(`/admin/usuarios${qs ? `?${qs}` : ''}`)
    if (Array.isArray(raw)) {
      const items = raw.map(item => mapUserFromAdminBackend(item))
      return { items, totalPages: 1, totalElements: items.length, page: 0 }
    }
    const contenido = raw.contenido ?? raw.content ?? []
    return {
      items: contenido.map(item => mapUserFromAdminBackend(item)),
      totalPages: raw.totalPages ?? raw.total_paginas ?? 1,
      totalElements: raw.totalElements ?? raw.total_elementos ?? contenido.length,
      page: raw.number ?? raw.page ?? (filters.page ?? 0),
    }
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

  async getPendingShelterRequests() {
    const data = await httpClient.get('/admin/refugios/pendientes')
    const list = Array.isArray(data) ? data : []
    return list.map(mapShelterRequestFromBackend)
  }

  async getPendingAdoptionSolicitudes() {
    const data = await httpClient.get('/admin/solicitudes/pendientes')
    const list = Array.isArray(data) ? data : (data.contenido ?? data.content ?? [])
    return list.map(mapAdoptionSolicitudFromBackend)
  }

  async approveAdoptionSolicitud(id) {
    const result = await httpClient.put(`/admin/solicitudes/${id}/aprobar`)
    return mapAdoptionSolicitudFromBackend(result)
  }

  async rejectAdoptionSolicitud(id) {
    const result = await httpClient.put(`/admin/solicitudes/${id}/rechazar`)
    return mapAdoptionSolicitudFromBackend(result)
  }

  async getAllAnimals(filters = {}) {
    const params = new URLSearchParams()
    if (filters.estado) params.set('estado', filters.estado)
    if (filters.refugio_id) params.set('refugio_id', filters.refugio_id)
    if (filters.especie) params.set('especie', filters.especie)
    if (filters.busqueda) params.set('busqueda', filters.busqueda)
    if (filters.page !== undefined) params.set('page', filters.page)
    if (filters.size !== undefined) params.set('size', filters.size)
    const qs = params.toString()
    const raw = await httpClient.get(`/admin/animales${qs ? `?${qs}` : ''}`)
    if (Array.isArray(raw)) {
      const items = raw.map(mapAnimalFromBackend)
      return { items, totalPages: 1, totalElements: items.length, page: 0 }
    }
    const contenido = raw.contenido ?? raw.content ?? []
    return {
      items: contenido.map(mapAnimalFromBackend),
      totalPages: raw.totalPages ?? raw.total_paginas ?? 1,
      totalElements: raw.totalElements ?? raw.total_elementos ?? contenido.length,
      page: raw.number ?? raw.page ?? (filters.page ?? 0),
    }
  }

  async updateAnimalStatus(id, estado) {
    const result = await httpClient.put(`/admin/animales/${id}/estado`, { estado })
    return mapAnimalFromBackend(result)
  }

  async getAllRefugios(filters = {}) {
    const params = new URLSearchParams()
    if (filters.estado) params.set('estado', filters.estado)
    if (filters.region) params.set('region', filters.region)
    if (filters.busqueda) params.set('busqueda', filters.busqueda)
    if (filters.page !== undefined) params.set('page', filters.page)
    if (filters.size !== undefined) params.set('size', filters.size)
    const qs = params.toString()
    const raw = await httpClient.get(`/admin/refugios${qs ? `?${qs}` : ''}`)
    if (Array.isArray(raw)) {
      const items = raw.map(mapRefugioFromAdminBackend)
      return { items, totalPages: 1, totalElements: items.length, page: 0 }
    }
    const contenido = raw.contenido ?? raw.content ?? []
    return {
      items: contenido.map(mapRefugioFromAdminBackend),
      totalPages: raw.totalPages ?? raw.total_paginas ?? 1,
      totalElements: raw.totalElements ?? raw.total_elementos ?? contenido.length,
      page: raw.number ?? raw.page ?? (filters.page ?? 0),
    }
  }
}
