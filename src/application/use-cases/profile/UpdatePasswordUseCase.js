export class UpdatePasswordUseCase {
  constructor(profileRepository) {
    this.profileRepository = profileRepository
  }

  async execute(userId, currentPassword, newPassword) {
    if (!currentPassword) throw new Error('Debes ingresar tu contraseña actual.')
    if (!newPassword || newPassword.length < 6) {
      throw new Error('La nueva contraseña debe tener al menos 6 caracteres.')
    }
    return this.profileRepository.updatePassword(userId, currentPassword, newPassword)
  }
}
