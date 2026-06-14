export class Shelter {
  constructor({
    id, name, description = '', location = '', region = '',
    address = '', phone = '', email = '',
    animalCount = 0, foundedYear = '',
  }) {
    this.id = id
    this.name = name
    this.description = description
    this.location = location
    this.region = region
    this.address = address
    this.phone = phone
    this.email = email
    this.animalCount = animalCount
    this.foundedYear = foundedYear
  }

  get initial() {
    return this.name[0].toUpperCase()
  }
}
