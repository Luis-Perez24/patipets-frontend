import { IAnimalRepository } from '@/domain/repositories/IAnimalRepository'
import { Animal } from '@/domain/entities/Animal'
import { httpClient } from '@/infrastructure/api/httpClient'
import {
  mapAnimalFromBackend,
  mapAnimalToBackend,
  mapAnimalUpdateToBackend,
  mapAnimalFiltersToBackend,
} from '@/infrastructure/api/mappers'

export class AnimalRepository extends IAnimalRepository {
  async getAll(filters = {}, options = {}) {
    const params = mapAnimalFiltersToBackend(filters)
    const searchParams = new URLSearchParams()

    Object.entries(params).forEach(([k, v]) => {
      const isNotEmptyArray = Array.isArray(v) && v.length > 0
      const isTruthyScalar = !Array.isArray(v) && v

      if (isNotEmptyArray || isTruthyScalar) {
        searchParams.set(k, v)
      }
    })
    const qs = searchParams.toString()
    const path = `/public/animales${qs ? `?${qs}` : ''}`
    const data = await httpClient.get(path, { signal: options.signal })
    const list = Array.isArray(data) ? data : []
    return list.map(item => new Animal(mapAnimalFromBackend(item)))
  }

  async getById(id) {
    const data = await httpClient.get(`/public/animales/${id}`)
    return new Animal(mapAnimalFromBackend(data))
  }

  async getByShelterId(shelterId) {
    const data = await httpClient.get(`/refugios/${shelterId}/animales`)
    const list = Array.isArray(data) ? data : []
    return list.map(item => new Animal(mapAnimalFromBackend(item)))
  }

  async create(data) {
    const body = mapAnimalToBackend(data)
    const archivos = (data.photos || []).filter(p => p instanceof File)
    const formData = new FormData()
    formData.append('datos', new Blob([JSON.stringify(body)], { type: 'application/json' }))
    archivos.forEach(file => formData.append('archivos', file))
    const result = await httpClient.requestFormData(
      'POST', `/refugios/${body.refugioId}/animales`, formData)
    return new Animal(mapAnimalFromBackend(result))
  }

  async update(id, data) {
    const shelterId = data.shelterId
    const fotosAMantener = (data.photos || []).filter(p => typeof p === 'string')
    const archivos = (data.photos || []).filter(p => p instanceof File)
    const body = mapAnimalUpdateToBackend(data, fotosAMantener)
    const formData = new FormData()
    formData.append('datos', new Blob([JSON.stringify(body)], { type: 'application/json' }))
    archivos.forEach(file => formData.append('archivos', file))
    const result = await httpClient.requestFormData(
      'PUT', `/refugios/${shelterId}/animales/${id}`, formData)
    return new Animal(mapAnimalFromBackend(result))
  }

  async delete(shelterId, id) {
    await httpClient.delete(`/refugios/${shelterId}/animales/${id}`)
    return true
  }

  async uploadImage(file) {
    const formData = new FormData()
    formData.append('file', file)
    const result = await httpClient.requestFormData('POST', '/test/upload', formData)
    if (typeof result === 'string') return result
    if (result?.url) return result.url
    if (result?.urls?.length) return result.urls[0]
    throw new Error('No se pudo obtener la URL de la imagen.')
  }
}
