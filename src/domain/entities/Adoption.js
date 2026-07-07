export class Adoption {
  constructor({
    id, animalId, animalName, animalFoto, shelterId, shelterName,
    userId, userName, email, phone, address, region, comuna,
    housingType, hasOutdoorSpace, hasChildren, childrenAges,
    hasOtherPets, otherPetsDetail, hoursAlone, caretaker,
    nivelActividad, descripcionEspacio,
    agreements, signature,
    status = 'pendiente', createdAt,
  }) {
    this.id = id
    this.animalId = animalId
    this.animalName = animalName
    this.animalFoto = animalFoto || null
    this.shelterId = shelterId
    this.shelterName = shelterName
    this.userId = userId
    this.userName = userName
    this.email = email
    this.phone = phone
    this.address = address
    this.region = region
    this.comuna = comuna
    this.housingType = housingType
    this.hasOutdoorSpace = hasOutdoorSpace
    this.hasChildren = hasChildren
    this.childrenAges = childrenAges
    this.hasOtherPets = hasOtherPets
    this.otherPetsDetail = otherPetsDetail
    this.hoursAlone = hoursAlone
    this.caretaker = caretaker
    this.nivelActividad = nivelActividad || 'MODERADO'
    this.descripcionEspacio = descripcionEspacio || ''
    this.agreements = agreements
    this.signature = signature
    this.status = status
    this.createdAt = createdAt || new Date().toISOString()
  }

  get formattedDate() {
    return new Date(this.createdAt).toLocaleDateString('es-CL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  get statusLabel() {
    const labels = {
      pendiente: 'Pendiente',
      aprobada: 'Aprobada, en proceso',
      rechazada: 'Rechazada',
      completada: 'Adopción confirmada',
    }
    return labels[this.status] || this.status
  }
}
