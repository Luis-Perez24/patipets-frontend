const ANIMAL_IMAGES = {
  Perro: ['/perro1.png', '/perro2.png'],
  Gato: ['/gato2.png', '/gato3.png'],
}
const FALLBACK = '/hamu.png'

export function getAnimalImage(animal) {
  if (animal.photos?.length) return animal.photos[0]
  const pool = ANIMAL_IMAGES[animal.species]
  if (pool) return pool[Math.floor(Math.random() * pool.length)]
  return FALLBACK
}
