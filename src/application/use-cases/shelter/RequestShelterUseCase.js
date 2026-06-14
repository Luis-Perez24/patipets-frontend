import { IShelterRepository } from '@/domain/repositories/IShelterRepository'

export class RequestShelterUseCase {
  constructor(repo) {
    if (!(repo instanceof IShelterRepository)) {
      throw new Error('RequestShelterUseCase: repo must implement IShelterRepository')
    }
    this.repo = repo
  }

  async execute(data) {
    const errors = []
    if (!data.nombre?.trim()) errors.push('El nombre del refugio es obligatorio')
    if (!data.direccion?.trim()) errors.push('La dirección es obligatoria')
    if (!data.region?.trim()) errors.push('La región es obligatoria')
    if (!data.capacidad || data.capacidad < 1) errors.push('La capacidad debe ser al menos 1')
    if (!data.userId) errors.push('Usuario no autenticado')

    if (errors.length > 0) {
      throw new Error(errors.join('\n'))
    }

    return this.repo.requestShelter(data)
  }
}
