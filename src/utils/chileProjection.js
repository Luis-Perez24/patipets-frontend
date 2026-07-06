const REF_LAT_RAD = (-33.5 * Math.PI) / 180
const LON_SCALE = Math.cos(REF_LAT_RAD)

export function projectLonLat(lon, lat) {
  return {
    x: lon * LON_SCALE,
    y: -lat,
  }
}

export function computeBounds(points) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const { x, y } of points) {
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }
  return { minX, minY, maxX, maxY }
}
