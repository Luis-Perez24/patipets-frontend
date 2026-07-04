import comunasData from './comunasChile.json'

export function getRegiones() {
  return comunasData.regiones.map(r => r.region)
}

export function getComunasByRegion(region) {
  const found = comunasData.regiones.find(r => r.region === region)
  return found ? found.comunas : []
}
