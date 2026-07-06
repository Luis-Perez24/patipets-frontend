import { isValidEmail } from '@/utils/validation'

export class LoginUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository
  }

  async execute(email, password) {
    if (!email || !password) {
      throw new Error('Todos los campos son obligatorios.')
    }
    if (!isValidEmail(email)) {
      throw new Error('Ingresa un correo electrónico válido.')
    }
    return this.authRepository.login(email, password)
  }
}
