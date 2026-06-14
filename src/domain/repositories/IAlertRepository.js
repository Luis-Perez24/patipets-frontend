export class IAlertRepository {
  async create(_data) {
    throw new Error('IAlertRepository: create() not implemented')
  }

  async getByShelterId(_shelterId) {
    throw new Error('IAlertRepository: getByShelterId() not implemented')
  }

  async getActiveAlerts() {
    throw new Error('IAlertRepository: getActiveAlerts() not implemented')
  }

  async resolve(_id) {
    throw new Error('IAlertRepository: resolve() not implemented')
  }

  async delete(_id) {
    throw new Error('IAlertRepository: delete() not implemented')
  }
}
