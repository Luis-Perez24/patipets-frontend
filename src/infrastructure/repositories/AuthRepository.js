import { IAuthRepository } from '@/domain/repositories/IAuthRepository'
import { User } from '@/domain/entities/User'

function persistUser(user) {
  localStorage.setItem('auth_token', 'simulated-token')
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
  async login(email, _password) {
    await new Promise(r => setTimeout(r, 300))
    const roles = email === 'admin@test.cl' ? ['ciudadano', 'admin'] : ['ciudadano']
    const user = { id: email === 'admin@test.cl' ? 'admin1' : '1', name: email.split('@')[0], email, roles }
    persistUser(user)
    return new User(user)
  }

  async register({ name, email, password: _password }) {
    await new Promise(r => setTimeout(r, 300))
    const user = {
      id: crypto.randomUUID?.() || Date.now().toString(),
      name, email, roles: ['ciudadano'],
    }
    persistUser(user)
    return new User(user)
  }

  async logout() {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  async getCurrentUser() {
    if (!localStorage.getItem('auth_token')) return null
    const data = loadUser()
    return data ? new User(data) : null
  }

  async activarRol(rol) {
    await new Promise(r => setTimeout(r, 200))
    const data = loadUser()
    if (!data) throw new Error('No hay sesión activa')
    if (!data.roles.includes(rol)) {
      data.roles.push(rol)
    }
    persistUser(data)
    return new User(data)
  }
}
