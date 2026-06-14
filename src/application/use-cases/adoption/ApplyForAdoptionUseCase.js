export class ApplyForAdoptionUseCase {
  constructor(adoptionRepository) {
    this.adoptionRepository = adoptionRepository
  }

  async execute(data) {
    const required = ['animalId', 'animalName', 'userId', 'userName', 'email', 'phone', 'address', 'region', 'housingType', 'caretaker', 'agreements', 'signature']
    for (const field of required) {
      if (!data[field] || (Array.isArray(data[field]) && data[field].length === 0)) {
        throw new Error(`El campo ${field} es obligatorio.`)
      }
    }
    if (data.agreements.length < 6) {
      throw new Error('Debes aceptar todos los compromisos.')
    }
    return this.adoptionRepository.apply(data)
  }
}
