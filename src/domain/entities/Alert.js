export class Alert {
  constructor({
    id, shelterId, shelterName,
    title, description, urgencyLevel = 'MEDIO',
    status = 'activa', createdAt,
  }) {
    this.id = id
    this.shelterId = shelterId
    this.shelterName = shelterName
    this.title = title
    this.description = description
    this.urgencyLevel = urgencyLevel
    this.status = status
    this.createdAt = createdAt || new Date().toISOString()
  }

  get urgencyLabel() {
    const labels = { BAJO: 'Bajo', MEDIO: 'Medio', URGENTE: 'Urgente' }
    return labels[this.urgencyLevel] || this.urgencyLevel
  }

  get statusLabel() {
    const labels = { activa: 'Activa', resuelta: 'Resuelta' }
    return labels[this.status] || this.status
  }

  get formattedDate() {
    return new Date(this.createdAt).toLocaleDateString('es-CL', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  }
}
