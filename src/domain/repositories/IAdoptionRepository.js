export class IAdoptionRepository {
  async apply(_data) {
    throw new Error('IAdoptionRepository: apply() not implemented')
  }

  async getByUserId(_userId) {
    throw new Error('IAdoptionRepository: getByUserId() not implemented')
  }

  async getByShelterId(_shelterId) {
    throw new Error('IAdoptionRepository: getByShelterId() not implemented')
  }

  async updateStatus(_id, _status) {
    throw new Error('IAdoptionRepository: updateStatus() not implemented')
  }

  async confirmarEntrega(_id) {
    throw new Error('IAdoptionRepository: confirmarEntrega() not implemented')
  }
}
