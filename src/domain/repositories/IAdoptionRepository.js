export class IAdoptionRepository {
  async apply(_data) {
    throw new Error('IAdoptionRepository: apply() not implemented')
  }

  async getByUserId(_userId) {
    throw new Error('IAdoptionRepository: getByUserId() not implemented')
  }
}
