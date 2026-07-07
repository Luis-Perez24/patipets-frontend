export class IProfileRepository {
  async getProfile(_userId) {
    throw new Error('IProfileRepository: getProfile() not implemented')
  }

  async updateProfile(_userId, _data) {
    throw new Error('IProfileRepository: updateProfile() not implemented')
  }

  async updatePassword(_userId, _currentPassword, _newPassword) {
    throw new Error('IProfileRepository: updatePassword() not implemented')
  }

  async getActivities() {
    throw new Error('IProfileRepository: getActivities() not implemented')
  }

  async deleteAccount(_userId) {
    throw new Error('IProfileRepository: deleteAccount() not implemented')
  }
}
