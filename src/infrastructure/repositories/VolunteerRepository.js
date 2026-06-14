import { IVolunteerRepository } from '@/domain/repositories/IVolunteerRepository'
import { VolunteerOpportunity } from '@/domain/entities/VolunteerOpportunity'
import { VolunteerApplication } from '@/domain/entities/VolunteerApplication'

const MOCK_OPPORTUNITIES = [
  {
    id: 'vo1', shelterId: 's1', shelterName: 'Patita Feliz', shelterLocation: 'Temuco',
    title: 'Paseos de perros',
    description: 'Buscamos voluntarios para sacar a pasear a los perros del refugio durante las mañanas.',
    helpType: 'paseos', date: '2026-07-01', requiredProfile: 'Mayor de 18 años, disponible 2h por la mañana.',
    status: 'abierta',
  },
  {
    id: 'vo2', shelterId: 's1', shelterName: 'Patita Feliz', shelterLocation: 'Temuco',
    title: 'Limpieza de jaulas',
    description: 'Ayuda con la limpieza y desinfección de las áreas de los animales.',
    helpType: 'limpieza', date: '2026-06-15', requiredProfile: 'Sin experiencia necesaria.',
    status: 'abierta',
  },
  {
    id: 'vo3', shelterId: 's2', shelterName: 'Hogar Canino', shelterLocation: 'Temuco',
    title: 'Transporte de rescates',
    description: 'Necesitamos conductores voluntarios para trasladar animales rescatados al veterinario.',
    helpType: 'transporte', date: '2026-06-20', requiredProfile: 'Licencia de conducir vigente, vehículo propio.',
    status: 'abierta',
  },
  {
    id: 'vo4', shelterId: 's3', shelterName: 'Gatitos Chile', shelterLocation: 'Santiago',
    title: 'Atención en jornada de esterilización',
    description: 'Voluntarios para apoyar en la jornada masiva de esterilización del mes.',
    helpType: 'atencion', date: '2026-07-10', requiredProfile: 'Experiencia en manejo de gatos.',
    status: 'abierta',
  },
]

const APPLICATIONS = []

let oppCounter = 0

export class VolunteerRepository extends IVolunteerRepository {
  async getOpportunities() {
    await new Promise(r => setTimeout(r, 200))
    return MOCK_OPPORTUNITIES.map(o => new VolunteerOpportunity(o))
  }

  async getOpportunityById(id) {
    await new Promise(r => setTimeout(r, 150))
    const opp = MOCK_OPPORTUNITIES.find(o => o.id === id)
    return opp ? new VolunteerOpportunity(opp) : null
  }

  async apply(data) {
    await new Promise(r => setTimeout(r, 300))
    const app = new VolunteerApplication({
      id: crypto.randomUUID?.() || Date.now().toString(),
      ...data,
    })
    APPLICATIONS.push(app)
    return app
  }

  async getByUserId(userId) {
    await new Promise(r => setTimeout(r, 150))
    return APPLICATIONS.filter(a => a.userId === userId).map(a => new VolunteerApplication({ ...a }))
  }

  async createOpportunity(data) {
    await new Promise(r => setTimeout(r, 300))
    oppCounter++
    const opp = {
      id: `vo_${Date.now()}_${oppCounter}`,
      shelterId: data.shelterId,
      shelterName: data.shelterName,
      shelterLocation: data.shelterLocation,
      title: data.title,
      description: data.description || '',
      helpType: data.helpType,
      date: data.date,
      requiredProfile: data.requiredProfile || '',
      status: 'abierta',
      createdAt: new Date().toISOString(),
    }
    MOCK_OPPORTUNITIES.push(opp)
    return new VolunteerOpportunity(opp)
  }

  async getByShelterId(shelterId) {
    await new Promise(r => setTimeout(r, 150))
    return MOCK_OPPORTUNITIES
      .filter(o => o.shelterId === shelterId)
      .map(o => new VolunteerOpportunity(o))
  }
}
