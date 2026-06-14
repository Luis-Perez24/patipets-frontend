export class UpdateProfileUseCase {
  constructor(profileRepository) {
    this.profileRepository = profileRepository
  }

  async execute(userId, data) {
    if (!userId) throw new Error('Se requiere el ID de usuario.')
    if (!data.name || !data.name.trim()) throw new Error('El nombre es obligatorio.')
    if (!data.email || !data.email.trim()) throw new Error('El correo electrónico es obligatorio.')
    return this.profileRepository.updateProfile(userId, data)
  }
}
