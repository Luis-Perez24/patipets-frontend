export class VolunteerApplication {
  constructor({
    id, opportunityId, opportunityTitle, shelterId, shelterName,
    userId, userName, helpType, availability, message,
    status = 'pendiente', createdAt,
  }) {
    this.id = id
    this.opportunityId = opportunityId
    this.opportunityTitle = opportunityTitle || ''
    this.shelterId = shelterId
    this.shelterName = shelterName
    this.userId = userId
    this.userName = userName
    this.helpType = helpType
    this.availability = availability
    this.message = message
    this.status = status
    this.createdAt = createdAt || new Date().toISOString()
  }

  get formattedDate() {
    return new Date(this.createdAt).toLocaleDateString('es-CL', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  }

  get statusLabel() {
    const labels = { pendiente: 'Pendiente', aceptada: 'Aceptada', rechazada: 'Rechazada' }
    return labels[this.status] || this.status
  }

  get helpTypeLabel() {
    const labels = { paseos: 'Paseos', limpieza: 'Limpieza', transporte: 'Transporte', atencion: 'Atención', otros: 'Otros' }
    return labels[this.helpType] || this.helpType
  }
}
