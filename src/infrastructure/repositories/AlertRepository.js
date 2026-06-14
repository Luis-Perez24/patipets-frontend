import { IAlertRepository } from '@/domain/repositories/IAlertRepository'
import { Alert } from '@/domain/entities/Alert'

const MOCK_ALERTS = [
  {
    id: 'a1', shelterId: 's1', shelterName: 'Patita Feliz',
    title: 'Cirugía urgente para Max', description: 'El perro Max tiene una herida que requiere cirugía inmediata.',
    urgencyLevel: 'URGENTE', status: 'activa', createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'a2', shelterId: 's1', shelterName: 'Patita Feliz',
    title: 'Falta alimento para gatos', description: 'Necesitamos donaciones de alimento para gatos adultos.',
    urgencyLevel: 'MEDIO', status: 'activa', createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'a3', shelterId: 's2', shelterName: 'Hogar Canino',
    title: 'Mantas y frazadas', description: 'Se necesitan mantas para los perros durante el invierno.',
    urgencyLevel: 'BAJO', status: 'activa', createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
]

const STORE = [...MOCK_ALERTS]

export class AlertRepository extends IAlertRepository {
  async create(data) {
    await new Promise(r => setTimeout(r, 300))
    const alert = new Alert({
      id: `a_${Date.now()}`,
      shelterId: data.shelterId,
      shelterName: data.shelterName || '',
      title: data.title,
      description: data.description || '',
      urgencyLevel: data.urgencyLevel || 'MEDIO',
      status: 'activa',
      createdAt: new Date().toISOString(),
    })
    STORE.push(alert)
    return alert
  }

  async getByShelterId(shelterId) {
    await new Promise(r => setTimeout(r, 150))
    return STORE
      .filter(a => a.shelterId === shelterId)
      .map(a => new Alert({ ...a }))
  }

  async getActiveAlerts() {
    await new Promise(r => setTimeout(r, 150))
    return STORE
      .filter(a => a.status === 'activa')
      .map(a => new Alert({ ...a }))
  }

  async resolve(id) {
    await new Promise(r => setTimeout(r, 200))
    const alert = STORE.find(a => a.id === id)
    if (!alert) throw new Error('Alerta no encontrada')
    alert.status = 'resuelta'
    return new Alert({ ...alert })
  }

  async delete(id) {
    await new Promise(r => setTimeout(r, 200))
    const idx = STORE.findIndex(a => a.id === id)
    if (idx === -1) throw new Error('Alerta no encontrada')
    STORE.splice(idx, 1)
  }
}
