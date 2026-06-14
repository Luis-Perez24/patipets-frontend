export class IAnimalRepository {
  async getAll(_filters = {}) {
    throw new Error('IAnimalRepository: getAll() not implemented')
  }

  async getById(_id) {
    throw new Error('IAnimalRepository: getById() not implemented')
  }

  async create(_data) {
    throw new Error('IAnimalRepository: create() not implemented')
  }

  async update(_id, _data) {
    throw new Error('IAnimalRepository: update() not implemented')
  }

  async delete(_shelterId, _id) {
    throw new Error('IAnimalRepository: delete() not implemented')
  }

  async getByShelterId(_shelterId) {
    throw new Error('IAnimalRepository: getByShelterId() not implemented')
  }

  async uploadImage(_file) {
    throw new Error('IAnimalRepository: uploadImage() not implemented')
  }
}
