export class ShelterRequest {
  constructor({ id, userId, userName, nombre, direccion, region, capacidad, descripcion = '', status = 'pendiente', requestDate = null }) {
    this.id = id
    this.userId = userId
    this.userName = userName
    this.nombre = nombre
    this.direccion = direccion
    this.region = region
    this.capacidad = capacidad
    this.descripcion = descripcion
    this.status = status
    this.requestDate = requestDate || new Date().toISOString()
  }
}
