export class IShelterRepository {
  async getAll() {
    throw new Error('IShelterRepository: getAll() not implemented')
  }

  async requestShelter(_data) {
    throw new Error('IShelterRepository: requestShelter() not implemented')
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

  async getUsers(_filters) {
    throw new Error('IShelterRepository: getUsers() not implemented')
  }

  async getUser(_id) {
    throw new Error('IShelterRepository: getUser() not implemented')
  }

  async updateUser(_id, _data) {
    throw new Error('IShelterRepository: updateUser() not implemented')
  }

  async blockUser(_id) {
    throw new Error('IShelterRepository: blockUser() not implemented')
  }

  async unblockUser(_id) {
    throw new Error('IShelterRepository: unblockUser() not implemented')
  }

  async getPendingSolicitudes() {
    throw new Error('IShelterRepository: getPendingSolicitudes() not implemented')
  }
}
