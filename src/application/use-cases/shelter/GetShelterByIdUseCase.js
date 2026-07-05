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
    return this.repo.getById(id)
  }
}
