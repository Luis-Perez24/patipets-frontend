export class Animal {
  constructor({ id, name, species, breed, age, health, status = 'disponible', shelterId, photos = [] }) {
    this.id = id
    this.name = name
    this.species = species
    this.breed = breed
    this.age = age
    this.health = health
    this.status = status
    this.shelterId = shelterId
    this.photos = photos
  }
}
