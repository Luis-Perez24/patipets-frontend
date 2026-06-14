import { IProfileRepository } from '@/domain/repositories/IProfileRepository'
import { Profile } from '@/domain/entities/Profile'

const MOCK_ACTIVITIES = [
  {
    id: '1', type: 'adopcion', title: 'Adoptó a Luna',
    description: ', la mezcla de Labrador.',
    timestamp: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
  {
    id: '2', type: 'postulacion', title: 'Envió postulación',
    description: ' para voluntariado de fin de semana en El Santuario Vivo.',
    timestamp: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
]

let storedProfile = null

function defaultProfile(userId) {
  return {
    id: 'p1',
    userId: userId || '1',
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    location: 'Temuco, Chile',
    phone: '+56 9 1234 5678',
    bio: 'Amante de los animales y comprometida con el bienestar animal.',
    joinDate: '2024-02-15T00:00:00.000Z',
    roles: ['ciudadano'],
    shelterId: 's1',
  }
}

export class ProfileRepository extends IProfileRepository {
  async getProfile(userId) {
    await new Promise(r => setTimeout(r, 150))
    if (!storedProfile) {
      storedProfile = defaultProfile(userId)
    }
    return new Profile({ ...storedProfile })
  }

  async updateProfile(userId, data) {
    await new Promise(r => setTimeout(r, 200))
    if (!storedProfile) {
      storedProfile = defaultProfile(userId)
    }
    Object.assign(storedProfile, data)
    return new Profile({ ...storedProfile })
  }

  async updatePassword(_userId, currentPassword, newPassword) {
    await new Promise(r => setTimeout(r, 200))
    if (!currentPassword) throw new Error('Debes ingresar tu contraseña actual.')
    if (currentPassword.length < 6) throw new Error('Contraseña actual incorrecta.')
    if (!newPassword || newPassword.length < 6) throw new Error('La nueva contraseña debe tener al menos 6 caracteres.')
    return true
  }

  async getActivities() {
    await new Promise(r => setTimeout(r, 100))
    return MOCK_ACTIVITIES
  }
}
