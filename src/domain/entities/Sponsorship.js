export class Sponsorship {
  constructor({
    id, animalId, animalName, shelterId, shelterName,
    userId, userName, userEmail, supportType, commitment,
    status = 'activo', createdAt,
  }) {
    this.id = id
    this.animalId = animalId
    this.animalName = animalName
    this.shelterId = shelterId
    this.shelterName = shelterName
    this.userId = userId
    this.userName = userName
    this.userEmail = userEmail || ''
    this.supportType = supportType
    this.commitment = commitment
    this.status = status
    this.createdAt = createdAt || new Date().toISOString()
  }

  get formattedDate() {
    return new Date(this.createdAt).toLocaleDateString('es-CL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  get statusLabel() {
    const labels = { activo: 'Activo', completado: 'Completado', cancelado: 'Cancelado' }
    return labels[this.status] || this.status
  }

  get supportTypeLabel() {
    const labels = { visitas: 'Visitas', insumos: 'Insumos', paseos: 'Paseos', otro: 'Otro' }
    return labels[this.supportType] || this.supportType
  }
}
