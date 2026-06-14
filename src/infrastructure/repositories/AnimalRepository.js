import { IAnimalRepository } from '@/domain/repositories/IAnimalRepository'
import { Animal } from '@/domain/entities/Animal'

let MOCK_ANIMALS = [
  {
    id: '1', name: 'Luna', species: 'Perro', breed: 'Labrador', age: 3,
    health: 'Excelente', status: 'disponible', size: 'grande', ageGroup: 'adulto',
    location: 'Araucanía', shelterName: 'Patita Feliz',
    shelterPhone: '+56 9 1234 5678', shelterEmail: 'contacto@patitafeliz.cl',
    shelterAddress: 'Av. Alemania 123, Temuco',
    photos: [],
    description: 'Compañera fiel buscando un hogar lleno de amor y largas caminatas.',
    story: 'Luna fue rescatada de un terreno abandonado cuando tenía apenas un año. Desde entonces ha vivido en el refugio Patita Feliz, donde ha recibido todo el cariño y cuidados necesarios. Es una perra muy inteligente que ya conoce órdenes básicas y se lleva bien con otros perros.',
    personality: 'Luna es una perra tranquila y cariñosa. Le encanta estar cerca de las personas, recibir mimos en la pancita y salir a explorar nuevos lugares. Es ideal para una familia activa que disfrute de paseos al aire libre.',
  },
  {
    id: '2', name: 'Milo', species: 'Perro', breed: 'Beagle', age: 1,
    health: 'Buena', status: 'disponible', size: 'mediano', ageGroup: 'cachorro',
    location: 'Araucanía', shelterName: 'Hogar Canino',
    shelterPhone: '+56 9 9876 5432', shelterEmail: 'info@hogarcanino.cl',
    shelterAddress: 'Calle Los Laureles 456, Temuco',
    photos: [],
    description: 'Cachorro lleno de energía que derrite corazones con su mirada.',
    story: 'Milo llegó al refugio siendo muy pequeño, encontrado junto a sus hermanos en una caja abandonada. Ha crecido sano y fuerte gracias a los cuidados del equipo de Hogar Canino. Es un perro curioso y juguetón que está listo para encontrar una familia que lo adopte.',
    personality: 'Milo es un torbellino de alegría. Muy sociable, le encanta jugar con otros perros y con personas. Está en etapa de aprendizaje, por lo que necesita paciencia y dedicación.',
  },
  {
    id: '3', name: 'Canela', species: 'Gato', breed: 'Naranjo', age: 2,
    health: 'Buena', status: 'disponible', size: 'pequeño', ageGroup: 'adulto',
    location: 'Metropolitana', shelterName: 'Gatitos Chile',
    shelterPhone: '+56 2 2345 6789', shelterEmail: 'adopta@gatitoschile.cl',
    shelterAddress: 'Av. Providencia 789, Santiago',
    photos: [],
    description: 'Gata dulce y tranquila que ronronea con solo mirarla.',
    story: 'Canela fue abandonada en la puerta del refugio cuando tenía aproximadamente un año. A pesar de su difícil comienzo, es una gata increíblemente cariñosa que se adapta rápidamente a nuevos entornos.',
    personality: 'Canela es independiente pero le encanta la compañía humana. Disfruta tomar siestas al sol y jugar con juguetes de plumas. Es perfecta para departamento.',
  },
  {
    id: '4', name: 'Thor', species: 'Perro', breed: 'Pastor Alemán', age: 5,
    health: 'Regular', status: 'en proceso', size: 'grande', ageGroup: 'adulto',
    location: 'Los Ríos', shelterName: 'Patita Feliz',
    shelterPhone: '+56 9 1234 5678', shelterEmail: 'contacto@patitafeliz.cl',
    shelterAddress: 'Av. Alemania 123, Temuco',
    photos: [],
    description: 'Protector y leal, busca un hogar con espacio y cariño.',
    story: 'Thor fue entregado por su anterior familia debido a problemas de espacio. Es un perro noble que ha demostrado ser un excelente guardián. En el refugio ha recibido entrenamiento básico y atención veterinaria.',
    personality: 'Thor es un perro sereno y protector. Responde bien al entrenamiento y es muy leal a sus cuidadores. Necesita un hogar con patio y dueños con experiencia en razas grandes.',
  },
  {
    id: '5', name: 'Blanquita', species: 'Gato', breed: 'Blanco', age: 8,
    health: 'Buena', status: 'disponible', size: 'mediano', ageGroup: 'senior',
    location: 'Araucanía', shelterName: 'Gatitos Chile',
    shelterPhone: '+56 2 2345 6789', shelterEmail: 'adopta@gatitoschile.cl',
    shelterAddress: 'Av. Providencia 789, Santiago',
    photos: [],
    description: 'Gata senior que aún tiene mucho amor que dar en sus años dorados.',
    story: 'Blanquita pasó toda su vida con una dueña que lamentablemente falleció. Desde entonces está en el refugio, esperando a alguien que le devuelva la alegría de un hogar.',
    personality: 'Blanquita es una gata tranquila y agradecida. Disfruta de las caricias suaves y las siestas en el regazo. Es ideal para una persona mayor o alguien que busque una compañía serena.',
  },
  {
    id: '6', name: 'Rocky', species: 'Perro', breed: 'Mestizo', age: 2,
    health: 'Excelente', status: 'disponible', size: 'mediano', ageGroup: 'cachorro',
    location: 'Metropolitana', shelterName: 'Hogar Canino',
    shelterPhone: '+56 9 9876 5432', shelterEmail: 'info@hogarcanino.cl',
    shelterAddress: 'Calle Los Laureles 456, Temuco',
    photos: [],
    description: 'El compañero perfecto para aventuras y tardes de juegos.',
    story: 'Rocky fue encontrado en la calle por un voluntario del refugio. A pesar de su pasado incierto, es uno de los perros más felices y agradecidos del refugio.',
    personality: 'Rocky es extrovertido y ama a todos por igual. Tiene una energía inagotable y disfruta mucho de los juegos de pelota. Se lleva bien con niños y otros perros.',
  },
  {
    id: '7', name: 'Pelusa', species: 'Gato', breed: 'Atigrado', age: 4,
    health: 'Buena', status: 'disponible', size: 'pequeño', ageGroup: 'adulto',
    location: 'Los Ríos', shelterName: 'Patita Feliz',
    shelterPhone: '+56 9 1234 5678', shelterEmail: 'contacto@patitafeliz.cl',
    shelterAddress: 'Av. Alemania 123, Temuco',
    photos: [],
    description: 'Gata suave y mimosa que ilumina cualquier rincón del hogar.',
    story: 'Pelusa llegó al refugio cuando sus dueños se mudaron al extranjero. Siempre ha sido una gata de interior, acostumbrada a la calidez del hogar.',
    personality: 'Pelusa es extremadamente afectuosa y vocal. Le encanta seguir a sus dueños por la casa y "ayudar" en cualquier tarea. Es muy limpia y usa bien su arenero.',
  },
  {
    id: '8', name: 'Bruno', species: 'Otro', breed: 'Conejo', age: 1,
    health: 'Excelente', status: 'disponible', size: 'pequeño', ageGroup: 'cachorro',
    location: 'Araucanía', shelterName: 'Hogar Canino',
    shelterPhone: '+56 9 9876 5432', shelterEmail: 'info@hogarcanino.cl',
    shelterAddress: 'Calle Los Laureles 456, Temuco',
    photos: [],
    description: 'Conejito suave y curioso, ideal para familias con espacio.',
    story: 'Bruno fue entregado al refugio porque su anterior familia no podía dedicarle el tiempo necesario. Es un conejo sano y bien cuidado que busca un hogar responsable.',
    personality: 'Bruno es curioso y sociable. Le gusta explorar espacios seguros y recibir caricias en la cabeza. Es activo durante las mañanas y tranquilo por las tardes.',
  },
]

const FILTER_FIELDS = ['species', 'size', 'ageGroup', 'location', 'search', 'shelterName']

function matchesFilters(animal, filters) {
  return FILTER_FIELDS.every((field) => {
    const value = filters[field]
    if (!value || value.length === 0 || value === 'todas') return true
    if (field === 'size') {
      return value.includes(animal.size)
    }
    if (field === 'search') {
      const q = value.toLowerCase()
      return animal.name.toLowerCase().includes(q)
          || animal.breed.toLowerCase().includes(q)
    }
    return animal[field]?.toLowerCase() === value.toLowerCase()
  })
}

export class AnimalRepository extends IAnimalRepository {
  async getAll(filters = {}) {
    await new Promise(r => setTimeout(r, 200))
    const filtered = MOCK_ANIMALS.filter(a => matchesFilters(a, filters))
    return filtered.map(item => new Animal(item))
  }

  async getById(id) {
    await new Promise(r => setTimeout(r, 150))
    const animal = MOCK_ANIMALS.find(a => a.id === id)
    return animal ? new Animal(animal) : null
  }

  async create(data) {
    await new Promise(r => setTimeout(r, 200))
    const animal = {
      id: crypto.randomUUID?.() || Date.now().toString(),
      ...data,
      photos: [],
    }
    MOCK_ANIMALS.push(animal)
    return new Animal(animal)
  }

  async update(id, data) {
    await new Promise(r => setTimeout(r, 200))
    const idx = MOCK_ANIMALS.findIndex(a => a.id === id)
    if (idx === -1) return null
    MOCK_ANIMALS[idx] = { ...MOCK_ANIMALS[idx], ...data }
    return new Animal(MOCK_ANIMALS[idx])
  }

  async delete(id) {
    await new Promise(r => setTimeout(r, 150))
    const idx = MOCK_ANIMALS.findIndex(a => a.id === id)
    if (idx === -1) return false
    MOCK_ANIMALS.splice(idx, 1)
    return true
  }

  async getByShelterId(shelterId) {
    await new Promise(r => setTimeout(r, 150))
    return MOCK_ANIMALS
      .filter(a => a.shelterId === shelterId)
      .map(a => new Animal(a))
  }
}
