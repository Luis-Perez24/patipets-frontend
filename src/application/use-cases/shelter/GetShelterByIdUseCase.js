import { IShelterRepository } from '@/domain/repositories/IShelterRepository'

export class GetShelterByIdUseCase {
  constructor(repo) {
    if (!(repo instanceof IShelterRepository)) {
      throw new Error('GetShelterByIdUseCase: repo must implement IShelterRepository')
    }
    this.repo = repo
  }

  async execute(id) {
    if (!id) throw new Error('ID del refugio es obligatorio.')
    const shelters = await this.repo.getAll()
    const shelter = shelters.find(s => s.id === id)
    if (!shelter) throw new Error('Refugio no encontrado.')
    return shelter
  }
}
