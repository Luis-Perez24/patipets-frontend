import { IAuthRepository } from '@/domain/repositories/IAuthRepository'
import { User } from '@/domain/entities/User'
import { httpClient } from '@/infrastructure/api/httpClient'

export class AuthRepository extends IAuthRepository {
  async login(email, password) {
    try {
      const data = await httpClient.post('/auth/login', { email, password })
      localStorage.setItem('auth_token', data.token)
      return new User(data.user)
    } catch {
      // Fallback simulado mientras no hay backend real
      await new Promise(r => setTimeout(r, 300))
      localStorage.setItem('auth_token', 'simulated-token')
      return new User({
        id: '1',
        name: email.split('@')[0],
        email,
        roles: ['ciudadano'],
      })
    }
  }

  async register({ name, email, password }) {
    try {
      const data = await httpClient.post('/auth/register', { name, email, password })
      localStorage.setItem('auth_token', data.token)
      return new User(data.user)
    } catch {
      // Fallback simulado
      await new Promise(r => setTimeout(r, 300))
      localStorage.setItem('auth_token', 'simulated-token')
      return new User({
        id: crypto.randomUUID?.() || Date.now().toString(),
        name,
        email,
        roles: ['ciudadano'],
      })
    }
  }

  async logout() {
    try {
      await httpClient.post('/auth/logout')
    } catch {
      // Sin backend: solo limpieza local
    }
    localStorage.removeItem('auth_token')
  }

  async getCurrentUser() {
    try {
      const data = await httpClient.get('/auth/me')
      return new User(data.user)
    } catch {
      if (!localStorage.getItem('auth_token')) return null
      // Si hay token pero no hay backend, retorna null
      return null
    }
  }
}
