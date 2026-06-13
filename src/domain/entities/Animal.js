export class Animal {
  constructor({
    id, name, species, breed, age, health, status = 'disponible',
    shelterId, photos = [],
    description = '', story = '', personality = '',
    size = '', ageGroup = '', location = '',
    shelterName = '', shelterPhone = '', shelterEmail = '', shelterAddress = '',
  }) {
    this.id = id
    this.name = name
    this.species = species
    this.breed = breed
    this.age = age
    this.health = health
    this.status = status
    this.shelterId = shelterId
    this.photos = photos
    this.description = description
    this.story = story
    this.personality = personality
    this.size = size
    this.ageGroup = ageGroup
    this.location = location
    this.shelterName = shelterName
    this.shelterPhone = shelterPhone
    this.shelterEmail = shelterEmail
    this.shelterAddress = shelterAddress
  }
}
