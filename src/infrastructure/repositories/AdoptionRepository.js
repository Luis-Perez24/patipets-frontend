import { IAdoptionRepository } from '@/domain/repositories/IAdoptionRepository'
import { Adoption } from '@/domain/entities/Adoption'

const STORE = []

export class AdoptionRepository extends IAdoptionRepository {
  async apply(data) {
    await new Promise(r => setTimeout(r, 300))
    const adoption = new Adoption({
      id: crypto.randomUUID?.() || Date.now().toString(),
      ...data,
    })
    STORE.push(adoption)
    return adoption
  }

  async getByUserId(userId) {
    await new Promise(r => setTimeout(r, 150))
    return STORE.filter(a => a.userId === userId).map(a => new Adoption({ ...a }))
  }
}
