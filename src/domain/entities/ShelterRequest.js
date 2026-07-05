export class ShelterRequest {
  constructor({ id, userId, userName, nombre, descripcion = '', direccion = '', region = '', comuna = '', capacidad = 0, email = '', numeroContacto = '', foto = null, latitud = null, longitud = null, status = 'pendiente', requestDate = null }) {
    this.id = id
    this.userId = userId
    this.userName = userName
    this.nombre = nombre
    this.descripcion = descripcion
    this.direccion = direccion
    this.region = region
    this.comuna = comuna
    this.capacidad = capacidad
    this.email = email
    this.numeroContacto = numeroContacto
    this.foto = foto
    this.latitud = latitud
    this.longitud = longitud
    this.status = status
    this.requestDate = requestDate || new Date().toISOString()
  }

  get formattedDate() {
    return new Date(this.requestDate).toLocaleDateString('es-CL', {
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
      aprobada: 'Aprobada',
      rechazada: 'Rechazada',
    }
    return labels[this.status] || this.status
  }
}
