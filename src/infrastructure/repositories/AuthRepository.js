import { IAuthRepository } from '@/domain/repositories/IAuthRepository'
import { User } from '@/domain/entities/User'
import { httpClient } from '@/infrastructure/api/httpClient'
import { mapUserFromBackend } from '@/infrastructure/api/mappers'

export class AuthRepository extends IAuthRepository {
  async login(email, password) {
    const data = await httpClient.post('/auth/login', { email, password })
    const token = data.token
    const rawUser = data.usuario ?? data
    const mapped = mapUserFromBackend(rawUser)
    localStorage.setItem('auth_token', token)
    return new User(mapped)
  }

  async register({ name, email, password, numeroContacto, region, comuna, direccion }) {
    const data = await httpClient.post('/auth/register', {
      nombre: name,
      email,
      password,
      numeroContacto,
      region,
      comuna,
      direccion,
    })
    const token = data.token
    const rawUser = data.usuario ?? data
    const mapped = mapUserFromBackend(rawUser)
    localStorage.setItem('auth_token', token)
    return new User(mapped)
  }

  async logout() {
    try {
      await httpClient.post('/auth/logout')
    } catch {
      // ignore server error, clean up locally
    }
    localStorage.removeItem('auth_token')
  }

  async getCurrentUser() {
    if (!localStorage.getItem('auth_token')) return null
    try {
      const data = await httpClient.get('/auth/me')
      const rawUser = data.usuario ?? data
      const mapped = mapUserFromBackend(rawUser)
      return new User(mapped)
    } catch (e) {
      console.warn('Error al obtener usuario actual:', e)
      return null
    }
  }

  async activarRol(rol) {
    const data = await httpClient.post('/auth/activar-rol', { rol })
    const rawUser = data.usuario ?? data
    const mapped = mapUserFromBackend(rawUser)
    return new User(mapped)
  }
}
