export class ApplyForSponsorshipUseCase {
  constructor(sponsorshipRepository) {
    this.sponsorshipRepository = sponsorshipRepository
  }

  async execute(data) {
    if (!data.animalId) throw new Error('Falta información del animal.')
    if (!data.userId) throw new Error('Debes iniciar sesión para apadrinar.')
    if (!data.supportType) throw new Error('Selecciona un tipo de apoyo.')
    if (!data.commitment || !data.commitment.trim()) {
      throw new Error('Describe brevemente tu compromiso.')
    }
    if (!data.accepted) throw new Error('Debes aceptar los términos de apadrinamiento.')
    return this.sponsorshipRepository.apply(data)
  }
}
