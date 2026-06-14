export class VolunteerOpportunity {
  constructor({
    id, shelterId, shelterName, shelterLocation,
    title, description, helpType, date, requiredProfile,
    status = 'abierta', createdAt,
  }) {
    this.id = id
    this.shelterId = shelterId
    this.shelterName = shelterName
    this.shelterLocation = shelterLocation
    this.title = title
    this.description = description
    this.helpType = helpType
    this.date = date
    this.requiredProfile = requiredProfile
    this.status = status
    this.createdAt = createdAt || new Date().toISOString()
  }

  get formattedDate() {
    return new Date(this.date || this.createdAt).toLocaleDateString('es-CL', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  }

  get statusLabel() {
    return this.status === 'abierta' ? 'Abierta' : 'Cerrada'
  }

  get helpTypeLabel() {
    const labels = { paseos: 'Paseos', limpieza: 'Limpieza', transporte: 'Transporte', atencion: 'Atención', otros: 'Otros' }
    return labels[this.helpType] || this.helpType
  }
}
