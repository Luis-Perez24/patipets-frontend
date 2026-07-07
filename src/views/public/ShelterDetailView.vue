<script setup>
import { ref, computed, onMounted, watch } from 'vue'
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
import AnimalCard from '@/components/catalog/AnimalCard.vue'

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

const availableAnimals = computed(() => animals.value.filter(a => a.status !== 'ADOPTADO'))
const adoptedAnimals = computed(() => animals.value.filter(a => a.status === 'ADOPTADO'))

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    shelter.value = await getShelterById.execute(route.params.id)
    if (shelter.value) {
      animals.value = await getAnimalsByShelter.execute(route.params.id)
      const allAlerts = await getAlertsByShelter.execute(route.params.id)
      alerts.value = allAlerts.filter(a => a.status === 'activa')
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
      <div class="bg-red-50 text-red-700 rounded-2xl p-6 text-sm font-medium shadow-sm inline-block border border-red-100">
        {{ error }}
      </div>
    </div>

    <div v-else-if="!shelter" class="max-w-4xl mx-auto pt-24 px-4 text-center flex flex-col items-center">
      <div class="w-20 h-20 bg-olive/10 text-olive rounded-full flex items-center justify-center mb-4">
        <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h1 class="text-2xl font-extrabold text-heading">Refugio no encontrado</h1>
      <p class="text-dark/50 mt-2 font-medium">El refugio que buscas no existe o ha sido eliminado.</p>
      <button @click="router.push('/refugios')" class="mt-8 bg-olive hover:bg-olive/90 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-sm hover:-translate-y-0.5 hover:shadow-olive/20 cursor-pointer">
        Volver a refugios
      </button>
    </div>

    <template v-else>
      <div class="bg-gradient-to-b from-white to-[#FAF8F5] border-b border-black/5 shadow-sm relative overflow-hidden">
        <!-- Elementos decorativos de fondo -->
        <div class="absolute top-0 right-0 w-96 h-96 bg-olive/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div class="absolute bottom-0 left-0 w-64 h-64 bg-olive/5 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4 pointer-events-none"></div>

        <div class="max-w-6xl mx-auto px-4 md:px-8 py-10 relative z-10">
          <button
            class="text-sm text-olive font-bold hover:bg-olive/10 px-4 py-2 rounded-lg transition-colors mb-8 inline-flex items-center gap-1.5 -ml-4 cursor-pointer"
            @click="router.push('/refugios')"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver a refugios
          </button>

          <div class="flex flex-col md:flex-row md:items-start gap-10">
            <!-- Avatar del refugio -->
            <div class="w-28 h-28 md:w-36 md:h-36 rounded-[2rem] bg-gradient-to-br from-olive to-[#4a5a2a] flex items-center justify-center text-white text-5xl font-extrabold shrink-0 overflow-hidden shadow-xl shadow-olive/20 ring-4 ring-white">
              <img
                v-if="shelter.photo"
                :src="shelter.photo"
                :alt="shelter.name"
                class="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
              />
              <span v-else>{{ shelter.name?.[0]?.toUpperCase() || '?' }}</span>
            </div>
            
            <!-- Detalles del refugio -->
            <div class="flex-1">
              <h1 class="text-4xl md:text-5xl font-extrabold text-heading tracking-tight leading-tight mb-4 drop-shadow-sm">{{ shelter.name }}</h1>
              
              <div class="flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-1.5 bg-white px-4 py-1.5 rounded-full text-xs font-bold text-dark/70 border border-black/5 shadow-sm">
                  <svg class="w-4 h-4 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
                  {{ shelter.address }}
                </span>
                <span class="inline-flex items-center gap-1.5 bg-white px-4 py-1.5 rounded-full text-xs font-bold text-dark/70 border border-black/5 shadow-sm">
                  <svg class="w-4 h-4 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {{ shelter.location }}{{ shelter.comuna ? ', ' + shelter.comuna : '' }}, {{ shelter.region }}
                </span>
              </div>
              
              <!-- Caja de descripción mejorada -->
              <div v-if="shelter.description" class="mt-8 bg-olive/5 border border-olive/10 rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-sm group hover:bg-olive/10 transition-colors duration-300">
                <div class="absolute -top-4 -right-4 w-24 h-24 bg-olive/10 rounded-full blur-2xl group-hover:bg-olive/20 transition-colors duration-300"></div>
                <div class="absolute -bottom-4 -left-4 w-20 h-20 bg-olive/10 rounded-full blur-xl group-hover:bg-olive/20 transition-colors duration-300"></div>
                <p class="relative text-dark/80 leading-relaxed max-w-3xl font-medium text-[15px] md:text-[17px] italic">
                  "{{ shelter.description }}"
                </p>
              </div>

              <!-- Botones de contacto -->
              <div class="flex flex-wrap gap-4 mt-8 text-sm font-bold text-dark/60">
                <a
                  v-if="shelter.phone"
                  :href="`tel:${shelter.phone}`"
                  class="flex items-center gap-2.5 hover:text-white hover:bg-olive transition-all bg-white px-5 py-2.5 rounded-xl border border-black/5 shadow-sm group"
                >
                  <svg class="w-4 h-4 text-olive group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                  {{ shelter.phone }}
                </a>
                <a
                  v-if="shelter.email"
                  :href="`mailto:${shelter.email}`"
                  class="flex items-center gap-2.5 hover:text-white hover:bg-olive transition-all bg-white px-5 py-2.5 rounded-xl border border-black/5 shadow-sm group"
                >
                  <svg class="w-4 h-4 text-olive group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                  {{ shelter.email }}
                </a>
                <div v-if="shelter.foundedYear" class="flex items-center gap-2.5 bg-white px-5 py-2.5 rounded-xl border border-black/5 shadow-sm">
                  <svg class="w-4 h-4 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Fundado en {{ shelter.foundedYear }}
                </div>
              </div>
            </div>
            
            <!-- Acciones principales -->
            <div class="flex flex-col gap-3 shrink-0 w-full md:w-auto mt-4 md:mt-0">
              <a
                href="#animales-refugio"
                class="flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-olive text-white text-sm font-extrabold shadow-lg shadow-olive/30 hover:-translate-y-1 hover:shadow-xl hover:shadow-olive/40 transition-all cursor-pointer"
                @click.prevent="document.getElementById('animales-refugio').scrollIntoView({ behavior: 'smooth' })"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
                Adoptar Animal
              </a>
              <router-link
                to="/voluntariado"
                class="flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-white border-2 border-olive/10 text-olive text-sm font-extrabold hover:bg-olive/5 hover:border-olive/20 hover:-translate-y-0.5 transition-all cursor-pointer shadow-sm"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                </svg>
                Ser voluntario
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-6xl mx-auto px-4 md:px-8 py-16 flex flex-col gap-16">
        
        <!-- 2. Historial -->
        <HistorialRefugio v-if="historial" :historial="historial" />

        <!-- 3. Alertas -->
        <div v-if="alerts.length > 0">
          <div class="flex items-center gap-3 mb-8">
            <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 class="text-3xl font-extrabold text-heading tracking-tight">Alertas del refugio</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div
              v-for="alert in alerts"
              :key="'al-' + alert.id"
              class="bg-white rounded-2xl border border-black/5 p-6 flex flex-col gap-4 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group hover:-translate-y-1"
            >
              <div :class="[
                'absolute left-0 top-0 bottom-0 w-2 transition-all duration-300 group-hover:w-3',
                alert.urgencyLevel === 'URGENTE' ? 'bg-red-500' : alert.urgencyLevel === 'MEDIO' ? 'bg-amber-500' : 'bg-green-500'
              ]"></div>
              
              <div class="flex items-start justify-between gap-4 pl-3">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-3 flex-wrap mb-2">
                    <h3 class="font-extrabold text-heading text-xl leading-tight">{{ alert.title }}</h3>
                    <span :class="alert.urgencyLevel === 'URGENTE' ? 'bg-red-50 text-red-700 ring-red-500/30' : alert.urgencyLevel === 'MEDIO' ? 'bg-amber-50 text-amber-700 ring-amber-500/30' : 'bg-green-50 text-green-700 ring-green-500/30'" class="text-xs font-bold px-3 py-1.5 rounded-full ring-1 ring-inset whitespace-nowrap shadow-sm">
                      {{ alert.urgencyLabel || alert.urgencyLevel }}
                    </span>
                  </div>
                  <p v-if="alert.description" class="text-[15px] font-medium text-dark/70 mt-3 leading-relaxed">{{ alert.description }}</p>
                  <div class="flex items-center gap-2 mt-4 text-xs font-bold text-dark/40">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {{ alert.formattedDate }}
                  </div>
                </div>
              </div>
              <div v-if="alert.status === 'activa'" class="flex justify-end mt-4 pt-4 border-t border-black/5 pl-3">
                <button
                  class="bg-olive/10 text-olive text-sm font-bold rounded-xl px-6 py-2.5 hover:bg-olive hover:text-white transition-colors cursor-pointer w-full sm:w-auto shadow-sm"
                  @click.stop="handleRespond(alert)"
                >
                  Responder Alerta
                </button>
              </div>
            </div>
          </div>
          <p v-if="roleError" class="mt-6 bg-amber-50 text-amber-800 border border-amber-200 px-5 py-4 rounded-xl text-sm font-medium shadow-sm inline-block" v-html="roleError" />
        </div>

        <!-- 4. Animales del refugio -->
        <div id="animales-refugio" class="scroll-mt-24">
          <div class="flex items-center justify-between mb-8">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h2 class="text-3xl font-extrabold text-heading tracking-tight">
                Buscando hogar <span class="text-olive">({{ availableAnimals.length }})</span>
              </h2>
            </div>
            <router-link to="/catalogo" class="text-olive text-sm font-bold hover:underline hidden sm:inline-flex items-center gap-1">
              Ver todos los animales 
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </router-link>
          </div>

          <div v-if="availableAnimals.length === 0" class="bg-white rounded-3xl border border-black/5 p-16 text-center shadow-sm">
            <div class="w-20 h-20 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-6">
              <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 class="text-xl font-extrabold text-heading">Sin animales registrados</h3>
            <p class="text-dark/50 mt-2 font-medium">Este refugio no tiene animales buscando hogar actualmente.</p>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimalCard
              v-for="animal in availableAnimals"
              :key="animal.id"
              :animal="animal"
              :hide-location="true"
            />
          </div>
        </div>

        <!-- 5. Animales que fueron adoptados -->
        <div v-if="adoptedAnimals.length > 0">
          <div class="flex items-center gap-3 mb-8">
            <div class="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h2 class="text-3xl font-extrabold text-heading tracking-tight">
              Casos de éxito <span class="text-purple-600">({{ adoptedAnimals.length }})</span>
            </h2>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 opacity-90 hover:opacity-100 transition-opacity">
            <AnimalCard
              v-for="animal in adoptedAnimals"
              :key="animal.id"
              :animal="animal"
              :hide-location="true"
            />
          </div>
        </div>

        <!-- 6. Mapa -->
        <ShelterMapMini
          v-if="shelter.latitud != null && shelter.longitud != null"
          :lat="shelter.latitud"
          :lng="shelter.longitud"
          :label="shelter.name"
          class="rounded-[2rem] overflow-hidden shadow-sm border border-black/5"
        />

      </div>
    </template>
  </main>
</template>
