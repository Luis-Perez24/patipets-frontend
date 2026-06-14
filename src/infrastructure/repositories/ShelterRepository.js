import { IShelterRepository } from '@/domain/repositories/IShelterRepository'
import { Shelter } from '@/domain/entities/Shelter'
import { ShelterRequest } from '@/domain/entities/ShelterRequest'

const MOCK_SHELTERS = [
  {
    id: 's1',
    name: 'Patita Feliz',
    description: 'Refugio dedicado al rescate y rehabilitación de perros y gatos en situación de abandono. Contamos con un equipo de voluntarios comprometidos con el bienestar animal.',
    location: 'Temuco',
    region: 'Araucanía',
    address: 'Av. Alemania 123, Temuco',
    phone: '+56 9 1234 5678',
    email: 'contacto@patitafeliz.cl',
    animalCount: 3,
    foundedYear: '2018',
  },
  {
    id: 's2',
    name: 'Hogar Canino',
    description: 'Organización sin fines de lucro que brinda hogar temporal y atención veterinaria a perros rescatados. Promovemos la adopción responsable y la tenencia consciente.',
    location: 'Temuco',
    region: 'Araucanía',
    address: 'Calle Los Laureles 456, Temuco',
    phone: '+56 9 9876 5432',
    email: 'info@hogarcanino.cl',
    animalCount: 3,
    foundedYear: '2020',
  },
  {
    id: 's3',
    name: 'Gatitos Chile',
    description: 'Refugio especializado en la protección de gatos. Realizamos jornadas de esterilización, campañas de adopción y educación sobre tenencia responsable de felinos.',
    location: 'Santiago',
    region: 'Metropolitana',
    address: 'Av. Providencia 789, Santiago',
    phone: '+56 2 2345 6789',
    email: 'adopta@gatitoschile.cl',
    animalCount: 2,
    foundedYear: '2021',
  },
]

const MOCK_REQUESTS = []

let requestCounter = 0

export class ShelterRepository extends IShelterRepository {
  async getAll() {
    await new Promise(r => setTimeout(r, 200))
    return MOCK_SHELTERS.map(data => new Shelter(data))
  }

  async requestShelter(data) {
    await new Promise(r => setTimeout(r, 300))
    requestCounter++
    const request = new ShelterRequest({
      id: `sr_${requestCounter}`,
      userId: data.userId,
      userName: data.userName,
      nombre: data.nombre,
      direccion: data.direccion,
      region: data.region,
      capacidad: data.capacidad,
      descripcion: data.descripcion || '',
    })
    MOCK_REQUESTS.push(request)
    return request
  }

  async getPendingRequests() {
    await new Promise(r => setTimeout(r, 200))
    return MOCK_REQUESTS
      .filter(r => r.status === 'pendiente')
      .map(r => new ShelterRequest(r))
  }

  async approveRequest(id) {
    await new Promise(r => setTimeout(r, 300))
    const req = MOCK_REQUESTS.find(r => r.id === id)
    if (!req) throw new Error('Solicitud no encontrada')
    req.status = 'aprobado'
    return new ShelterRequest(req)
  }

  async rejectRequest(id) {
    await new Promise(r => setTimeout(r, 300))
    const req = MOCK_REQUESTS.find(r => r.id === id)
    if (!req) throw new Error('Solicitud no encontrada')
    req.status = 'rechazado'
    return new ShelterRequest(req)
  }
}
