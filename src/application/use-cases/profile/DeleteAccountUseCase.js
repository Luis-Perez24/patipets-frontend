export class DeleteAccountUseCase {
  constructor(profileRepository) {
    this.profileRepository = profileRepository
  }

  async execute(userId) {
    if (!userId) {
      throw new Error('ID de usuario requerido')
    }
    return await this.profileRepository.deleteAccount(userId)
  }
}
