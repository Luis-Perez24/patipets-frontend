export class GetUsersUseCase {
  constructor(shelterRepository) {
    this.shelterRepository = shelterRepository
  }

  async execute(filters = {}) {
    return this.shelterRepository.getUsers(filters)
  }
}
