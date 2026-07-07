export class Shelter {
  constructor({
    id, name, description = '', location = '', region = '',
    address = '', comuna = '', phone = '', email = '',
    latitud = null, longitud = null,
    photo = null, capacity = 0, animalCount = 0, foundedYear = '',
    status = 'PENDIENTE',
  }) {
    this.id = id
    this.name = name
    this.description = description
    this.location = location
    this.region = region
    this.address = address
    this.comuna = comuna
    this.phone = phone
    this.email = email
    this.latitud = latitud
    this.longitud = longitud
    this.photo = photo
    this.capacity = capacity
    this.animalCount = animalCount
    this.foundedYear = foundedYear
    this.status = status
  }

  get initial() {
    return this.name[0].toUpperCase()
  }

  get isApproved() {
    return this.status === 'APROBADO'
  }
}
