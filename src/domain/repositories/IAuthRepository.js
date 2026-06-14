export class IAuthRepository {
  async login(_email, _password) {
    throw new Error('IAuthRepository: login() not implemented')
  }

  async register(_data) {
    throw new Error('IAuthRepository: register() not implemented')
  }

  async logout() {
    throw new Error('IAuthRepository: logout() not implemented')
  }

  async getCurrentUser() {
    throw new Error('IAuthRepository: getCurrentUser() not implemented')
  }

  async activarRol(_rol) {
    throw new Error('IAuthRepository: activarRol() not implemented')
  }
}
