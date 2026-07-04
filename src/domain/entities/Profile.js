export class Profile {
  constructor({ id, userId, name, email, avatar = null, location = '', region = '', comuna = '', direccion = '', phone = '', bio = '', joinDate, roles = ['CIUDADANO'], shelterId = null }) {
    this.id = id
    this.userId = userId
    this.name = name
    this.email = email
    this.avatar = avatar
    this.location = location
    this.region = region
    this.comuna = comuna
    this.direccion = direccion
    this.phone = phone
    this.bio = bio
    this.joinDate = joinDate || new Date().toISOString()
    this.roles = roles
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

  get joinYear() {
    return new Date(this.joinDate).toLocaleDateString('es-CL', { year: 'numeric', month: 'long' })
  }
}
