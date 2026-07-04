export class RegisterUseCase {
  constructor(authRepository) {
    this.authRepository = authRepository
  }

  async execute({ name, email, password, confirmPassword, numeroContacto, region, comuna, direccion }) {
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
    if (!numeroContacto) {
      throw new Error('El número de contacto es obligatorio.')
    }
    if (!region) {
      throw new Error('La región es obligatoria.')
    }
    if (!comuna) {
      throw new Error('La comuna es obligatoria.')
    }
    if (!direccion) {
      throw new Error('La dirección es obligatoria.')
    }
    return this.authRepository.register({ name, email, password, numeroContacto, region, comuna, direccion })
  }
}
