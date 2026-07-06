export class ShelterHistorial {
  constructor({
    refugioId,
    refugioNombre,
    totalAnimales = 0,
    totalAdopciones = 0,
    animalesAdoptados = [],
  }) {
    this.refugioId = refugioId
    this.refugioNombre = refugioNombre
    this.totalAnimales = totalAnimales
    this.totalAdopciones = totalAdopciones
    this.animalesAdoptados = animalesAdoptados
  }
}
