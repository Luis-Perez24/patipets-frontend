import { IAnimalRepository } from '@/domain/repositories/IAnimalRepository'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_SIZE = 5 * 1024 * 1024

export class UploadAnimalImageUseCase {
  constructor(repo) {
    if (!(repo instanceof IAnimalRepository)) {
      throw new Error('UploadAnimalImageUseCase: repo must implement IAnimalRepository')
    }
    this.repo = repo
  }

  async execute(file) {
    if (!file) throw new Error('Debes seleccionar un archivo.')
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Formato no válido. Usa JPG, PNG, WebP o GIF.')
    }
    if (file.size > MAX_SIZE) {
      throw new Error('La imagen no puede superar los 5 MB.')
    }
    return this.repo.uploadImage(file)
  }
}
