import { ISponsorshipRepository } from '@/domain/repositories/ISponsorshipRepository'
import { Sponsorship } from '@/domain/entities/Sponsorship'
import { httpClient } from '@/infrastructure/api/httpClient'
import {
  mapApadrinamientoToSponsorship,
  mapSponsorshipDataToApadrinarRequest,
} from '@/infrastructure/api/mappers'

export class SponsorshipRepository extends ISponsorshipRepository {
  async apply(data) {
    const body = mapSponsorshipDataToApadrinarRequest(data)
    const result = await httpClient.post('/apadrinamientos', body)
    return new Sponsorship(mapApadrinamientoToSponsorship(result))
  }

  async getByUserId(_userId) {
    const raw = await httpClient.get('/apadrinamientos/mis-apadrinamientos')
    const list = Array.isArray(raw) ? raw : []
    return list.map(item => new Sponsorship(mapApadrinamientoToSponsorship(item)))
  }

  async getByShelterId(shelterId) {
    const raw = await httpClient.get(`/apadrinamientos/refugio/${shelterId}`)
    const list = Array.isArray(raw) ? raw : []
    return list.map(item => new Sponsorship(mapApadrinamientoToSponsorship(item)))
  }

  async cancelByRefugio(id, motivo) {
    const result = await httpClient.put(`/apadrinamientos/${id}/cancelar-refugio`, { motivo: motivo || '' })
    return new Sponsorship(mapApadrinamientoToSponsorship(result))
  }

  async cancelByPadrino(id, motivo) {
    const result = await httpClient.put(`/apadrinamientos/${id}/cancelar-padrino`, { motivo: motivo || '' })
    return new Sponsorship(mapApadrinamientoToSponsorship(result))
  }
}
