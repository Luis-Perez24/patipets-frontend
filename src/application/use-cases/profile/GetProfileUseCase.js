export class GetProfileUseCase {
  constructor(profileRepository) {
    this.profileRepository = profileRepository
  }

  async execute(userId) {
    if (!userId) throw new Error('Se requiere el ID de usuario.')
    return this.profileRepository.getProfile(userId)
  }
}
