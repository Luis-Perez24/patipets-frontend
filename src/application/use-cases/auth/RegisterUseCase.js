export class RegisterUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository
  }

  async execute({ name, email, password, confirmPassword }) {
    if (!name || !email || !password || !confirmPassword) {
      throw new Error('Todos los campos son obligatorios.')
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Ingresa un correo electrónico válido.')
    }
    if (password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres.')
    }
    if (password !== confirmPassword) {
      throw new Error('Las contraseñas no coinciden.')
    }
    return this.authRepository.register({ name, email, password })
  }
}
