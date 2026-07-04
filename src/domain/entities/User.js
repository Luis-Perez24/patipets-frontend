export class User {
  constructor({ id, name, email, roles = ['CIUDADANO'], avatar = null, phone = '', region = '', comuna = '', direccion = '', shelterId = null }) {
    this.id = id
    this.name = name
    this.email = email
    this.roles = roles
    this.avatar = avatar
    this.phone = phone
    this.region = region
    this.comuna = comuna
    this.direccion = direccion
    this.shelterId = shelterId
  }

  get initials() {
    return this.name
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  hasRole(role) {
    return this.roles.includes(role)
  }
}
