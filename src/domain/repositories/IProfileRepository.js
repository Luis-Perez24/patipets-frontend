export class IProfileRepository {
  async getProfile(_userId) {
    throw new Error('IProfileRepository: getProfile() not implemented')
  }

  async getActivities() {
    throw new Error('IProfileRepository: getActivities() not implemented')
  }
}
