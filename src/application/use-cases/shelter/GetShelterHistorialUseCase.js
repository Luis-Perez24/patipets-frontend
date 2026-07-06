export class GetShelterHistorialUseCase {
  constructor(repo) {
    if (!repo || typeof repo.getHistorial !== 'function') {
      throw new Error('GetShelterHistorialUseCase: repo must implement getHistorial()')
    }
    this.repo = repo
  }

  async execute(id) {
    if (!id) throw new Error('ID del refugio es obligatorio.')
    return this.repo.getHistorial(id)
  }
}
