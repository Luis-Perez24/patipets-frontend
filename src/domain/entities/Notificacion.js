export class Notificacion {
  constructor({
    id, tipo, titulo, mensaje, entidadRelacionadaId,
    leida = false, fechaCreacion,
  }) {
    this.id = id
    this.tipo = tipo
    this.titulo = titulo
    this.mensaje = mensaje
    this.entidadRelacionadaId = entidadRelacionadaId
    this.leida = leida
    this.fechaCreacion = fechaCreacion || new Date().toISOString()
  }

  get formattedDate() {
    return new Date(this.fechaCreacion).toLocaleDateString('es-CL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }
}
