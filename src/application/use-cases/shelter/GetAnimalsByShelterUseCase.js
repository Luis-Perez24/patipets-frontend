import { IAnimalRepository } from '@/domain/repositories/IAnimalRepository'

export class GetAnimalsByShelterUseCase {
  constructor(repo) {
    if (!(repo instanceof IAnimalRepository)) {
      throw new Error('GetAnimalsByShelterUseCase: repo must implement IAnimalRepository')
    }
    this.repo = repo
  }

  async execute(shelterId) {
    if (!shelterId) throw new Error('ID del refugio es obligatorio.')
    return this.repo.getByShelterId(shelterId)
  }
}
