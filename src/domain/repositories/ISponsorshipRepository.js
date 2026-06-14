export class ISponsorshipRepository {
  async apply(_data) {
    throw new Error('ISponsorshipRepository: apply() not implemented')
  }

  async getByUserId(_userId) {
    throw new Error('ISponsorshipRepository: getByUserId() not implemented')
  }
}
