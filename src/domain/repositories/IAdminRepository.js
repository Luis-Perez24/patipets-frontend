export class IAdminRepository {
  async getUsers(_filters) {
    throw new Error('IAdminRepository: getUsers() not implemented')
  }

  async getUsersPage(_filters) {
    throw new Error('IAdminRepository: getUsersPage() not implemented')
  }

  async getUser(_id) {
    throw new Error('IAdminRepository: getUser() not implemented')
  }

  async updateUser(_id, _data) {
    throw new Error('IAdminRepository: updateUser() not implemented')
  }

  async blockUser(_id) {
    throw new Error('IAdminRepository: blockUser() not implemented')
  }

  async unblockUser(_id) {
    throw new Error('IAdminRepository: unblockUser() not implemented')
  }

  async getPendingSolicitudes() {
    throw new Error('IAdminRepository: getPendingSolicitudes() not implemented')
  }

  async getPendingShelterRequests() {
    throw new Error('IAdminRepository: getPendingShelterRequests() not implemented')
  }

  async getPendingAdoptionSolicitudes() {
    throw new Error('IAdminRepository: getPendingAdoptionSolicitudes() not implemented')
  }

  async approveAdoptionSolicitud(_id) {
    throw new Error('IAdminRepository: approveAdoptionSolicitud() not implemented')
  }

  async rejectAdoptionSolicitud(_id) {
    throw new Error('IAdminRepository: rejectAdoptionSolicitud() not implemented')
  }

  async getAllAnimals(_filters = {}) {
    throw new Error('IAdminRepository: getAllAnimals() not implemented')
  }

  async updateAnimalStatus(_id, _estado) {
    throw new Error('IAdminRepository: updateAnimalStatus() not implemented')
  }

  async getAllRefugios(_filters = {}) {
    throw new Error('IAdminRepository: getAllRefugios() not implemented')
  }
}
