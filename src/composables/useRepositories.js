import { AdminRepository } from '@/infrastructure/repositories/AdminRepository'
import { AdoptionRepository } from '@/infrastructure/repositories/AdoptionRepository'
import { AlertRepository } from '@/infrastructure/repositories/AlertRepository'
import { AnimalRepository } from '@/infrastructure/repositories/AnimalRepository'
import { AuthRepository } from '@/infrastructure/repositories/AuthRepository'
import { NotificacionRepository } from '@/infrastructure/repositories/NotificacionRepository'
import { ProfileRepository } from '@/infrastructure/repositories/ProfileRepository'
import { ShelterRepository } from '@/infrastructure/repositories/ShelterRepository'
import { SponsorshipRepository } from '@/infrastructure/repositories/SponsorshipRepository'
import { VolunteerRepository } from '@/infrastructure/repositories/VolunteerRepository'

const cache = {}

export function useRepositories() {
  if (!cache.admin) cache.admin = new AdminRepository()
  if (!cache.adoption) cache.adoption = new AdoptionRepository()
  if (!cache.alert) cache.alert = new AlertRepository()
  if (!cache.animal) cache.animal = new AnimalRepository()
  if (!cache.auth) cache.auth = new AuthRepository()
  if (!cache.notificacion) cache.notificacion = new NotificacionRepository()
  if (!cache.profile) cache.profile = new ProfileRepository()
  if (!cache.shelter) cache.shelter = new ShelterRepository()
  if (!cache.sponsorship) cache.sponsorship = new SponsorshipRepository()
  if (!cache.volunteer) cache.volunteer = new VolunteerRepository()
  return cache
}
