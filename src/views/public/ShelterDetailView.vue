<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GetShelterByIdUseCase } from '@/application/use-cases/shelter/GetShelterByIdUseCase'
import { GetAnimalsByShelterUseCase } from '@/application/use-cases/shelter/GetAnimalsByShelterUseCase'
import { GetAlertsByShelterUseCase } from '@/application/use-cases/alert/GetAlertsByShelterUseCase'
import { GetShelterHistorialUseCase } from '@/application/use-cases/shelter/GetShelterHistorialUseCase'
import { ApplyForVolunteerUseCase } from '@/application/use-cases/volunteer/ApplyForVolunteerUseCase'
import { useRepositories } from '@/composables/useRepositories'
import { useAuthStore } from '@/stores/auth'
import { STATUS_LABELS } from '@/utils/statusStyles'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { getAnimalImage } from '@/utils/images'
import HistorialRefugio from '@/components/shelter/HistorialRefugio.vue'
import ShelterMapMini from '@/components/shelter/ShelterMapMini.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { shelter: shelterRepo, animal: animalRepo, alert: alertRepo, volunteer: volunteerRepo } = useRepositories()

const applyUseCase = new ApplyForVolunteerUseCase(volunteerRepo)
const roleError = ref('')

async function handleRespond(alert) {
  roleError.value = ''
  if (!auth.isAuthenticated) {
    router.push(`/login?redirect=/refugio/${route.params.id}`)
    return
  }
  const hasRole = auth.user?.roles?.some(r => r === 'VOLUNTARIO' || r === 'PADRINO')
  if (!hasRole) {
    roleError.value = `Necesitas ser voluntario o padrino para responder alertas. <a href="/perfil" class="underline">Ir a mi perfil y cambiar rol</a>.`
    return
  }
  try {
    await applyUseCase.execute({
      opportunityId: alert.id,
      userId: auth.user.id,
    })
    router.push(`/voluntariado-exitoso?title=${encodeURIComponent(alert.title)}`)
  } catch (e) {
    roleError.value = e.message || 'Error al inscribirse.'
  }
}
const getShelterById = new GetShelterByIdUseCase(shelterRepo)
const getAnimalsByShelter = new GetAnimalsByShelterUseCase(animalRepo)
const getAlertsByShelter = new GetAlertsByShelterUseCase(alertRepo)
const getShelterHistorial = new GetShelterHistorialUseCase(shelterRepo)

const shelter = ref(null)
const animals = ref([])
const alerts = ref([])
const historial = ref(null)
const loading = ref(true)
const error = ref('')

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    shelter.value = await getShelterById.execute(route.params.id)
    if (shelter.value) {
      animals.value = await getAnimalsByShelter.execute(route.params.id)
      alerts.value = await getAlertsByShelter.execute(route.params.id)
      try {
        historial.value = await getShelterHistorial.execute(route.params.id)
      } catch {
        historial.value = null
      }
    }
  } catch (e) {
    error.value = e.message || 'Error al cargar datos del refugio.'
  } finally {
    loading.value = false
  }
}

function urgencyClass(level) {
  const map = { BAJO: 'bg-blue-100 text-blue-700', MEDIO: 'bg-amber-100 text-amber-700', URGENTE: 'bg-red-100 text-red-700' }
  return map[level] || 'bg-gray-100 text-gray-700'
}

onMounted(loadData)
watch(() => route.params.id, loadData)
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div v-if="loading" class="flex items-center justify-center pt-24">
      <AppSpinner size="lg" />
    </div>

    <div v-else-if="error" class="max-w-4xl mx-auto pt-24 px-4 text-center">
      <div class="bg-red-50 text-red-700 rounded-xl p-4 text-sm inline-block">
        {{ error }}
      </div>
    </div>

    <div v-else-if="!shelter" class="max-w-4xl mx-auto pt-24 px-4 text-center">
      <h1 class="text-2xl font-bold text-heading">Refugio no encontrado</h1>
      <p class="text-dark/60 mt-2">El refugio que buscas no existe o ha sido eliminado.</p>
      <router-link to="/refugios" class="inline-block mt-6 text-olive font-medium hover:underline">
        ← Volver a refugios
      </router-link>
    </div>

    <template v-else>
      <div class="bg-white border-b border-muted">
      <div class="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <ShelterMapMini
          v-if="shelter.latitud != null && shelter.longitud != null"
          :lat="shelter.latitud"
          :lng="shelter.longitud"
          :label="shelter.name"
          class="mb-8"
        />
          <button
            class="text-sm text-olive font-medium hover:underline mb-4 inline-flex items-center gap-1"
            @click="router.push('/refugios')"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Volver a refugios
          </button>

          <div class="flex items-center gap-6">
            <div class="w-20 h-20 rounded-full bg-olive flex items-center justify-center text-white text-3xl font-bold shrink-0 overflow-hidden">
              <img
                v-if="shelter.photo"
                :src="shelter.photo"
                :alt="shelter.name"
                class="w-full h-full object-cover"
              />
              <span v-else>{{ shelter.name?.[0]?.toUpperCase() || '?' }}</span>
            </div>
            <div>
              <h1 class="text-3xl font-extrabold text-heading">{{ shelter.name }}</h1>
              <p class="text-dark/60 mt-1">{{ shelter.address }}</p>
              <p class="text-dark/60">{{ shelter.location }}{{ shelter.comuna ? ', ' + shelter.comuna : '' }}, {{ shelter.region }}</p>
            </div>
          </div>

          <div class="flex flex-wrap gap-6 mt-6 text-sm text-dark/60">
            <a
              v-if="shelter.phone"
              :href="`tel:${shelter.phone}`"
              class="flex items-center gap-2 hover:text-olive transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
              </svg>
              {{ shelter.phone }}
            </a>
            <a
              v-if="shelter.email"
              :href="`mailto:${shelter.email}`"
              class="flex items-center gap-2 hover:text-olive transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              {{ shelter.email }}
            </a>
            <span v-if="shelter.foundedYear" class="flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Desde {{ shelter.foundedYear }}
            </span>
          </div>

          <p v-if="shelter.description" class="mt-6 text-dark/70 leading-relaxed max-w-3xl">
            {{ shelter.description }}
          </p>

          <div class="mt-8 flex flex-wrap gap-3">
            <router-link
              to="/catalogo"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-olive text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              Adoptar
            </router-link>
            <router-link
              to="/voluntariado"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white border border-olive text-olive text-sm font-semibold hover:bg-olive/5 transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
              Ser voluntario
            </router-link>
            <a
              v-if="shelter.email"
              :href="`mailto:${shelter.email}?subject=Apoyo%20al%20refugio%20${encodeURIComponent(shelter.name)}`"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white border border-muted text-dark text-sm font-semibold hover:bg-muted transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              Contactar / Apoyar
            </a>
          </div>
        </div>
      </div>

      <div class="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <div v-if="alerts.length > 0" class="mb-10">
          <h2 class="text-2xl font-bold text-heading mb-6">Alertas del refugio</h2>
          <div class="flex flex-col gap-3">
            <div
              v-for="alert in alerts"
              :key="'al-' + alert.id"
              class="bg-white rounded-xl border border-muted border-l-4 p-5"
              :class="{
                'border-l-red-400': alert.urgencyLevel === 'URGENTE',
                'border-l-amber-400': alert.urgencyLevel === 'MEDIO',
                'border-l-blue-400': alert.urgencyLevel === 'BAJO',
              }"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <h3 class="font-bold text-heading">{{ alert.title }}</h3>
                    <span :class="urgencyClass(alert.urgencyLevel)" class="text-xs font-semibold px-2 py-0.5 rounded-full">
                      {{ alert.urgencyLabel }}
                    </span>
                  </div>
                  <p v-if="alert.description" class="text-sm text-dark/70 mt-1.5">{{ alert.description }}</p>
                  <p class="text-xs text-dark/40 mt-2">{{ alert.formattedDate }}</p>
                </div>
                <button
                  v-if="alert.status === 'activa'"
                  class="shrink-0 bg-olive text-white text-xs font-medium rounded-md px-3 py-1.5 hover:opacity-90 transition-opacity"
                  @click.stop="handleRespond(alert)"
                >
                  Responder
                </button>
              </div>
            </div>
          </div>
          <p v-if="roleError" class="mt-3 text-amber-700 text-sm" v-html="roleError" />
        </div>

        <h2 class="text-2xl font-bold text-heading mb-6">
          Animales en {{ shelter.name }} ({{ animals.length }})
        </h2>

        <div v-if="animals.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
          <p class="text-dark/60">Este refugio no tiene animales registrados actualmente.</p>
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="animal in animals"
            :key="animal.id"
            class="bg-white rounded-xl border border-muted overflow-hidden hover:shadow-card-hover transition-shadow cursor-pointer"
            @click="router.push(`/animal/${animal.id}`)"
          >
            <div class="aspect-[4/3] bg-muted/30 flex items-center justify-center overflow-hidden">
              <img
                :src="getAnimalImage(animal)"
                :alt="animal.name"
                class="w-full h-full object-cover"
              />
            </div>
            <div class="p-4">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-heading">{{ animal.name }}</h3>
                <span
                  class="text-xs font-semibold px-2 py-1 rounded-full"
                  :class="{
                    'bg-green-100 text-green-700': animal.status === 'disponible',
                    'bg-amber-100 text-amber-700': animal.status === 'en proceso',
                    'bg-gray-100 text-gray-700': animal.status === 'adoptado',
                  }"
                >
                  {{ STATUS_LABELS[animal.status] || 'Desconocido' }}
                </span>
              </div>
              <p class="text-sm text-dark/60 mt-1">{{ animal.species }} - {{ animal.breed }}</p>
              <p class="text-xs text-dark/50 mt-1">{{ animal.age }} años - {{ animal.location }}</p>
            </div>
          </div>
        </div>

        <HistorialRefugio v-if="historial" :historial="historial" />
      </div>
    </template>
  </main>
</template>
