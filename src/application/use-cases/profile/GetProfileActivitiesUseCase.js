export class GetProfileActivitiesUseCase {
  constructor(profileRepository) {
    this.profileRepository = profileRepository
  }

  async execute() {
    return this.profileRepository.getActivities()
  }
}
