import { ISponsorshipRepository } from '@/domain/repositories/ISponsorshipRepository'
import { Sponsorship } from '@/domain/entities/Sponsorship'

const STORE = []

export class SponsorshipRepository extends ISponsorshipRepository {
  async apply(data) {
    await new Promise(r => setTimeout(r, 300))
    const sponsorship = new Sponsorship({
      id: crypto.randomUUID?.() || Date.now().toString(),
      ...data,
    })
    STORE.push(sponsorship)
    return sponsorship
  }

  async getByUserId(userId) {
    await new Promise(r => setTimeout(r, 150))
    return STORE.filter(s => s.userId === userId).map(s => new Sponsorship({ ...s }))
  }
}
