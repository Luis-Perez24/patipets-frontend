export class CreateAlertUseCase {
  constructor(alertRepository) {
    this.alertRepository = alertRepository
  }

  async execute({ title, description, urgencyLevel, shelterId, shelterName }) {
    if (!title || title.trim().length === 0) throw new Error('El título es obligatorio')
    if (!shelterId) throw new Error('El refugio es obligatorio')
    const validUrgency = ['BAJO', 'MEDIO', 'URGENTE']
    if (!validUrgency.includes(urgencyLevel)) throw new Error('Nivel de urgencia inválido')

    return this.alertRepository.create({
      title: title.trim(),
      description: description?.trim() || '',
      urgencyLevel,
      shelterId,
      shelterName: shelterName || '',
    })
  }
}
