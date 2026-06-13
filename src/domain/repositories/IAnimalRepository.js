export class IAnimalRepository {
  async getAll(_filters = {}) {
    throw new Error('IAnimalRepository: getAll() not implemented')
  }

  async getById(_id) {
    throw new Error('IAnimalRepository: getById() not implemented')
  }
}
