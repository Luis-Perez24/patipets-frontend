import { IProfileRepository } from '@/domain/repositories/IProfileRepository'
import { Profile } from '@/domain/entities/Profile'
import { httpClient } from '@/infrastructure/api/httpClient'
import { mapProfileFromBackend, mapProfileToBackend } from '@/infrastructure/api/mappers'

export class ProfileRepository extends IProfileRepository {
  async getProfile(_userId) {
    const data = await httpClient.get('/auth/me')
    const rawUser = data.usuario ?? data
    return new Profile(mapProfileFromBackend(rawUser))
  }

  async updateProfile(userId, data) {
    const body = mapProfileToBackend(data)
    const result = await httpClient.put('/auth/me', body)
    return new Profile(mapProfileFromBackend(result))
  }

  async uploadPhoto(file) {
    const formData = new FormData()
    formData.append('archivo', file)
    const result = await httpClient.requestFormData('POST', '/auth/me/foto', formData)
    return result.foto_perfil ?? result.fotoUrl ?? result.url ?? null
  }

  async updatePassword(_userId, currentPassword, newPassword) {
    await httpClient.put('/auth/password', {
      passwordActual: currentPassword,
      nuevaPassword: newPassword,
    })
    return true
  }

  async getActivities() {
    try {
      const data = await httpClient.get('/auth/actividades')
      const list = Array.isArray(data) ? data : []
      return list.map(item => ({
        id: String(item.id ?? ''),
        type: item.tipo ?? 'postulacion',
        title: item.titulo ?? '',
        description: item.descripcion ?? '',
        timestamp: item.fecha ?? item.createdAt ?? new Date().toISOString(),
      }))
    } catch (e) {
      console.warn('Error al cargar actividades:', e)
      return []
    }
  }

  async deleteAccount(_userId) {
    await httpClient.delete('/auth/me')
    return true
  }
}
