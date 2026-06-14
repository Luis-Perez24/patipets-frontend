export class GetMySponsorshipsUseCase {
  constructor(sponsorshipRepository) {
    this.sponsorshipRepository = sponsorshipRepository
  }

  async execute(userId) {
    if (!userId) throw new Error('Se requiere el ID de usuario.')
    return this.sponsorshipRepository.getByUserId(userId)
  }
}
