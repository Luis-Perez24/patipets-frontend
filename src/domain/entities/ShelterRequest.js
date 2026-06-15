export class ShelterRequest {
  constructor({ id, userId, userName, nombre, direccion, region, capacidad, descripcion = '', latitud = null, longitud = null, status = 'pendiente', requestDate = null }) {
    this.id = id
    this.userId = userId
    this.userName = userName
    this.nombre = nombre
    this.direccion = direccion
    this.region = region
    this.capacidad = capacidad
    this.descripcion = descripcion
    this.latitud = latitud
    this.longitud = longitud
    this.status = status
    this.requestDate = requestDate || new Date().toISOString()
  }
}
