export const STATUS_LABELS = {
  disponible: 'Disponible',
  'en proceso': 'En proceso',
  adoptado: 'Adoptado',
}

const ADOPTION_STATUS = {
  pendiente: 'bg-amber-100 text-amber-800',
  en_revision: 'bg-blue-100 text-blue-800',
  aprobada: 'bg-blue-100 text-blue-800',
  rechazada: 'bg-red-100 text-red-800',
  completada: 'bg-green-100 text-green-800',
  disponible: 'bg-green-100 text-green-800',
  'en proceso': 'bg-amber-100 text-amber-800',
  adoptado: 'bg-gray-200 text-gray-600',
}

const VOLUNTEER_STATUS = {
  activa: 'bg-green-100 text-green-800',
  pendiente: 'bg-amber-100 text-amber-800',
  aceptada: 'bg-blue-100 text-blue-800',
  rechazada: 'bg-red-100 text-red-800',
  cancelada: 'bg-gray-200 text-gray-700',
}

const SPONSORSHIP_STATUS = {
  activo: 'bg-green-100 text-green-800',
  completado: 'bg-blue-100 text-blue-800',
  cancelado: 'bg-red-100 text-red-800',
}

export function getAdoptionStatusClass(status) {
  return ADOPTION_STATUS[status] || 'bg-gray-100 text-gray-700'
}

export function getVolunteerStatusClass(status) {
  return VOLUNTEER_STATUS[status] || 'bg-gray-100 text-gray-700'
}

export function getSponsorshipStatusClass(status) {
  return SPONSORSHIP_STATUS[status] || 'bg-gray-100 text-gray-700'
}

export function getAnimalStatusClass(status) {
  return ADOPTION_STATUS[status] || 'bg-gray-200 text-gray-600'
}

const SHELTER_REQUEST_STATUS = {
  pendiente: 'bg-amber-100 text-amber-800',
  aprobada: 'bg-green-100 text-green-800',
  rechazada: 'bg-red-100 text-red-800',
}

export function getShelterRequestStatusClass(status) {
  return SHELTER_REQUEST_STATUS[status] || 'bg-gray-100 text-gray-700'
}
