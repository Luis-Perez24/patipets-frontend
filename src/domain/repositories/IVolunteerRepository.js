export class IVolunteerRepository {
  async getOpportunities() {
    throw new Error('IVolunteerRepository: getOpportunities() not implemented')
  }

  async getOpportunityById(_id) {
    throw new Error('IVolunteerRepository: getOpportunityById() not implemented')
  }

  async apply(_data) {
    throw new Error('IVolunteerRepository: apply() not implemented')
  }

  async getByUserId(_userId) {
    throw new Error('IVolunteerRepository: getByUserId() not implemented')
  }

  async createOpportunity(_data) {
    throw new Error('IVolunteerRepository: createOpportunity() not implemented')
  }

  async getByShelterId(_shelterId) {
    throw new Error('IVolunteerRepository: getByShelterId() not implemented')
  }

  async getInscripcionesByShelter(_shelterId) {
    throw new Error('IVolunteerRepository: getInscripcionesByShelter() not implemented')
  }

  async accept(_id) {
    throw new Error('IVolunteerRepository: accept() not implemented')
  }

  async reject(_id, _motivo) {
    throw new Error('IVolunteerRepository: reject() not implemented')
  }

  async cancelByVolunteer(_id, _motivo) {
    throw new Error('IVolunteerRepository: cancelByVolunteer() not implemented')
  }
}
