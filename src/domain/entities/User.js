export class User {
  constructor({ id, name, email, roles = ['ciudadano'], avatar = null }) {
    this.id = id
    this.name = name
    this.email = email
    this.roles = roles
    this.avatar = avatar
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
