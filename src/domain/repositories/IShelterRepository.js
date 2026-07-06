export class IShelterRepository {
  async getAll() {
    throw new Error('IShelterRepository: getAll() not implemented')
  }

  async getById(_id) {
    throw new Error('IShelterRepository: getById() not implemented')
  }

  async getByIdForOwner(_id) {
    throw new Error('IShelterRepository: getByIdForOwner() not implemented')
  }

  async getHistorial(_id) {
    throw new Error('IShelterRepository: getHistorial() not implemented')
  }

  async requestShelter(_data) {
    throw new Error('IShelterRepository: requestShelter() not implemented')
  }

  async getMyRequests() {
    throw new Error('IShelterRepository: getMyRequests() not implemented')
  }

  async cancelRequest(_id, _motivo) {
    throw new Error('IShelterRepository: cancelRequest() not implemented')
  }

  async getPendingRequests() {
    throw new Error('IShelterRepository: getPendingRequests() not implemented')
  }

  async approveRequest(_id) {
    throw new Error('IShelterRepository: approveRequest() not implemented')
  }

  async rejectRequest(_id) {
    throw new Error('IShelterRepository: rejectRequest() not implemented')
  }

  async getDashboardStats() {
    throw new Error('IShelterRepository: getDashboardStats() not implemented')
  }

  async getPublicDashboardStats() {
    throw new Error('IShelterRepository: getPublicDashboardStats() not implemented')
  }
}
