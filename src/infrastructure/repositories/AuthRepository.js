import { IAuthRepository } from '@/domain/repositories/IAuthRepository'
import { User } from '@/domain/entities/User'

export class AuthRepository extends IAuthRepository {
  async login(email, _password) {
    await new Promise(r => setTimeout(r, 300))
    localStorage.setItem('auth_token', 'simulated-token')
    return new User({
      id: '1',
      name: email.split('@')[0],
      email,
      roles: ['ciudadano'],
    })
  }

  async register({ name, email, password: _password }) {
    await new Promise(r => setTimeout(r, 300))
    localStorage.setItem('auth_token', 'simulated-token')
    return new User({
      id: crypto.randomUUID?.() || Date.now().toString(),
      name,
      email,
      roles: ['ciudadano'],
    })
  }

  async logout() {
    localStorage.removeItem('auth_token')
  }

  async getCurrentUser() {
    if (!localStorage.getItem('auth_token')) return null
    return null
  }
}
