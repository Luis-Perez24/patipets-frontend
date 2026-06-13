import { IAnimalRepository } from '@/domain/repositories/IAnimalRepository'
import { Animal } from '@/domain/entities/Animal'
import { httpClient } from '@/infrastructure/api/httpClient'

const MOCK_ANIMALS = [
  { id: '1', name: 'Luna', species: 'Perro', breed: 'Labrador', age: 3, health: 'Excelente', status: 'disponible', size: 'grande', ageGroup: 'adulto', location: 'Araucanía', shelterName: 'Patita Feliz', photos: [] },
  { id: '2', name: 'Milo', species: 'Perro', breed: 'Beagle', age: 1, health: 'Buena', status: 'disponible', size: 'mediano', ageGroup: 'cachorro', location: 'Araucanía', shelterName: 'Hogar Canino', photos: [] },
  { id: '3', name: 'Canela', species: 'Gato', breed: 'Naranjo', age: 2, health: 'Buena', status: 'disponible', size: 'pequeño', ageGroup: 'adulto', location: 'Metropolitana', shelterName: 'Gatitos Chile', photos: [] },
  { id: '4', name: 'Thor', species: 'Perro', breed: 'Pastor Alemán', age: 5, health: 'Regular', status: 'en proceso', size: 'grande', ageGroup: 'adulto', location: 'Los Ríos', shelterName: 'Patita Feliz', photos: [] },
  { id: '5', name: 'Blanquita', species: 'Gato', breed: 'Blanco', age: 8, health: 'Buena', status: 'disponible', size: 'mediano', ageGroup: 'senior', location: 'Araucanía', shelterName: 'Gatitos Chile', photos: [] },
  { id: '6', name: 'Rocky', species: 'Perro', breed: 'Mestizo', age: 2, health: 'Excelente', status: 'disponible', size: 'mediano', ageGroup: 'cachorro', location: 'Metropolitana', shelterName: 'Hogar Canino', photos: [] },
  { id: '7', name: 'Pelusa', species: 'Gato', breed: 'Atigrado', age: 4, health: 'Buena', status: 'disponible', size: 'pequeño', ageGroup: 'adulto', location: 'Los Ríos', shelterName: 'Patita Feliz', photos: [] },
  { id: '8', name: 'Bruno', species: 'Otro', breed: 'Conejo', age: 1, health: 'Excelente', status: 'disponible', size: 'pequeño', ageGroup: 'cachorro', location: 'Araucanía', shelterName: 'Hogar Canino', photos: [] },
]

const FILTER_FIELDS = ['species', 'size', 'ageGroup', 'location', 'search']

function matchesFilters(animal, filters) {
  return FILTER_FIELDS.every((field) => {
    const value = filters[field]
    if (!value || value === 'todas') return true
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
    try {
      const data = await httpClient.get('/animals', { params: filters })
      return data.map(item => new Animal(item))
    } catch {
      await new Promise(r => setTimeout(r, 200))
      const filtered = MOCK_ANIMALS.filter(a => matchesFilters(a, filters))
      return filtered.map(item => new Animal(item))
    }
  }

  async getById(id) {
    try {
      const data = await httpClient.get(`/animals/${id}`)
      return new Animal(data)
    } catch {
      await new Promise(r => setTimeout(r, 150))
      const animal = MOCK_ANIMALS.find(a => a.id === id)
      return animal ? new Animal(animal) : null
    }
  }
}
