import { IAuthRepository } from '@/domain/repositories/IAuthRepository'
import { User } from '@/domain/entities/User'
import { httpClient } from '@/infrastructure/api/httpClient'
import { mapUserFromBackend } from '@/infrastructure/api/mappers'

function persistSession(token, user) {
  localStorage.setItem('auth_token', token)
  localStorage.setItem('auth_user', JSON.stringify(user))
}

function loadUser() {
  try {
    const raw = localStorage.getItem('auth_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export class AuthRepository extends IAuthRepository {
  async login(email, password) {
    const data = await httpClient.post('/auth/login', { email, password })
    const token = data.token
    const rawUser = data.usuario ?? data
    const mapped = mapUserFromBackend(rawUser)
    persistSession(token, mapped)
    return new User(mapped)
  }

  async register({ name, email, password }) {
    const data = await httpClient.post('/auth/register', {
      nombre: name,
      email,
      password,
    })
    const token = data.token
    const rawUser = data.usuario ?? data
    const mapped = mapUserFromBackend(rawUser)
    persistSession(token, mapped)
    return new User(mapped)
  }

  async logout() {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  async getCurrentUser() {
    if (!localStorage.getItem('auth_token')) return null
    try {
      const data = await httpClient.get('/auth/me')
      const rawUser = data.usuario ?? data
      const mapped = mapUserFromBackend(rawUser)
      persistSession(localStorage.getItem('auth_token'), mapped)
      return new User(mapped)
    } catch {
      const cached = loadUser()
      return cached ? new User(cached) : null
    }
  }

  async activarRol(rol) {
    const data = await httpClient.post('/auth/activar-rol', { rol })
    const rawUser = data.usuario ?? data
    const mapped = mapUserFromBackend(rawUser)
    persistSession(localStorage.getItem('auth_token'), mapped)
    return new User(mapped)
  }
}
