import { IVolunteerRepository } from '@/domain/repositories/IVolunteerRepository'

export class CreateVolunteerOpportunityUseCase {
  constructor(repo) {
    if (!(repo instanceof IVolunteerRepository)) {
      throw new Error('CreateVolunteerOpportunityUseCase: repo must implement IVolunteerRepository')
    }
    this.repo = repo
  }

  async execute(data) {
    const errors = []
    if (!data.title?.trim()) errors.push('El título es obligatorio')
    if (!data.helpType) errors.push('El tipo de ayuda es obligatorio')
    if (!data.date) errors.push('La fecha es obligatoria')
    if (!data.shelterId) errors.push('Refugio no identificado')

    if (errors.length > 0) {
      throw new Error(errors.join('\n'))
    }

    return this.repo.createOpportunity(data)
  }
}
