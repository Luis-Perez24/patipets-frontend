export class VolunteerApplication {
  constructor({
    id, opportunityId, opportunityTitle, shelterId, shelterName,
    userId, userName, helpType, availability, message,
    estado = 'activa', motivoCancelacion, fechaCancelacion, createdAt,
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
    this.estado = estado
    this.motivoCancelacion = motivoCancelacion || null
    this.fechaCancelacion = fechaCancelacion || null
    this.createdAt = createdAt || new Date().toISOString()
  }

  get formattedDate() {
    const d = this.createdAt ? new Date(this.createdAt) : new Date()
    return d.toLocaleDateString('es-CL', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  }

  get statusLabel() {
    const labels = {
      activa: 'Activa',
      cancelada: 'Cancelada por el refugio',
    }
    return labels[this.estado] || this.estado
  }

  get status() {
    return this.estado
  }

  get isActiva() {
    return this.estado === 'activa'
  }

  get helpTypeLabel() {
    const labels = { paseos: 'Paseos', limpieza: 'Limpieza', transporte: 'Transporte', atencion: 'Atención', otros: 'Otros' }
    return labels[this.helpType] || this.helpType
  }
}
