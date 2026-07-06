export class ISponsorshipRepository {
  async apply(_data) {
    throw new Error('ISponsorshipRepository: apply() not implemented')
  }

  async getByUserId(_userId) {
    throw new Error('ISponsorshipRepository: getByUserId() not implemented')
  }

  async getByShelterId(_shelterId) {
    throw new Error('ISponsorshipRepository: getByShelterId() not implemented')
  }

  async cancelByRefugio(_id, _motivo) {
    throw new Error('ISponsorshipRepository: cancelByRefugio() not implemented')
  }

  async cancelByPadrino(_id, _motivo) {
    throw new Error('ISponsorshipRepository: cancelByPadrino() not implemented')
  }
}
