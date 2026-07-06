<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GetAnimalsByShelterUseCase } from '@/application/use-cases/shelter/GetAnimalsByShelterUseCase'
import { GetAdoptionsByShelterUseCase } from '@/application/use-cases/adoption/GetAdoptionsByShelterUseCase'
import { GetVolunteerOpportunitiesByShelterUseCase } from '@/application/use-cases/volunteer/GetVolunteerOpportunitiesByShelterUseCase'
import { GetAlertsByShelterUseCase } from '@/application/use-cases/alert/GetAlertsByShelterUseCase'
import { useRepositories } from '@/composables/useRepositories'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import ResumenTab from '@/components/panel/ResumenTab.vue'
import AnimalesTab from '@/components/panel/AnimalesTab.vue'
import PostulacionesTab from '@/components/panel/PostulacionesTab.vue'
import ConvocatoriasTab from '@/components/panel/ConvocatoriasTab.vue'
import AlertasTab from '@/components/panel/AlertasTab.vue'
import InscripcionesTab from '@/components/panel/InscripcionesTab.vue'
import ApadrinamientosTab from '@/components/panel/ApadrinamientosTab.vue'
import ShelterOnboardingModal from '@/components/panel/ShelterOnboardingModal.vue'

const route = useRoute()
const router = useRouter()
const { shelter: shelterRepo, animal: animalRepo, adoption: adoptionRepo, volunteer: volunteerRepo, alert: alertRepo } = useRepositories()
const getAnimalsByShelter = new GetAnimalsByShelterUseCase(animalRepo)
const getAdoptionsByShelter = new GetAdoptionsByShelterUseCase(adoptionRepo)
const getOpportunitiesByShelter = new GetVolunteerOpportunitiesByShelterUseCase(volunteerRepo)
const getAlertsByShelter = new GetAlertsByShelterUseCase(alertRepo)

const shelter = ref(null)
const animals = ref([])
const applications = ref([])
const opportunities = ref([])
const alerts = ref([])
const activeTab = ref('resumen')
const loading = ref(true)
const error = ref('')

const TABS = [
  { key: 'resumen', label: 'Resumen' },
  { key: 'animales', label: 'Animales' },
  { key: 'postulaciones', label: 'Postulaciones' },
  { key: 'convocatorias', label: 'Convocatorias' },
  { key: 'inscripciones', label: 'Inscripciones' },
  { key: 'apadrinamientos', label: 'Apadrinamientos' },
  { key: 'alertas', label: 'Alertas' },
]

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const shelterId = route.params.shelterId
    const [shelterData, animalsData, applicationsData, opportunitiesData, alertsData] = await Promise.all([
      shelterRepo.getByIdForOwner(shelterId),
      getAnimalsByShelter.execute(shelterId),
      getAdoptionsByShelter.execute(shelterId),
      getOpportunitiesByShelter.execute(shelterId),
      getAlertsByShelter.execute(shelterId),
    ])
    shelter.value = shelterData
    animals.value = animalsData
    applications.value = applicationsData
    opportunities.value = opportunitiesData
    alerts.value = alertsData
  } catch (e) {
    error.value = e.message || 'Error al cargar datos del refugio.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const tabParam = route.query.tab
  if (tabParam && TABS.some(t => t.key === tabParam)) {
    activeTab.value = tabParam
  }
  loadData()
})

function onTabClick(tabKey) {
  activeTab.value = tabKey
  router.replace({ query: { ...route.query, tab: tabKey } })
}
</script>

<template>
  <div class="min-h-screen bg-panel-bg pb-12">
    <div v-if="loading" class="flex items-center justify-center pt-24">
      <AppSpinner size="lg" />
    </div>

    <div v-else-if="error" class="max-w-4xl mx-auto pt-24 px-4 text-center">
      <div class="bg-red-50 text-red-700 rounded-xl p-4 text-sm inline-block">
        {{ error }}
      </div>
    </div>

    <template v-else-if="!shelter">
      <div class="max-w-4xl mx-auto pt-24 px-4 text-center">
        <h1 class="text-2xl font-bold text-heading">Refugio no encontrado</h1>
        <p class="text-dark/60 mt-2">Verifica que la URL sea correcta.</p>
      </div>
    </template>

    <template v-else-if="shelter.status === 'PENDIENTE'">
      <div class="max-w-2xl mx-auto pt-24 px-4 text-center">
        <div class="bg-white rounded-xl border border-muted p-8">
          <div class="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
            <svg class="w-7 h-7 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-heading">Solicitud en revisión</h1>
          <p class="text-dark/60 mt-2">Tu solicitud de registro está siendo revisada por un administrador. Te avisaremos cuando sea aprobada.</p>
          <router-link to="/perfil" class="inline-block mt-6 text-sm font-semibold text-olive hover:underline">
            Volver a mi perfil
          </router-link>
        </div>
      </div>
    </template>

    <template v-else-if="shelter.status === 'RECHAZADO'">
      <div class="max-w-2xl mx-auto pt-24 px-4 text-center">
        <div class="bg-white rounded-xl border border-muted p-8">
          <div class="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <svg class="w-7 h-7 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-heading">Solicitud rechazada</h1>
          <p class="text-dark/60 mt-2">Tu solicitud de registro fue rechazada. Para más información, contacta al equipo de PatiPets.</p>
          <router-link to="/perfil" class="inline-block mt-6 text-sm font-semibold text-olive hover:underline">
            Volver a mi perfil
          </router-link>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="bg-gradient-to-br from-olive/5 to-transparent border-b border-muted/30">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-6">
          <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-olive to-olive/80 flex items-center justify-center text-white text-2xl font-bold shrink-0 shadow-sm overflow-hidden">
                <img
                  v-if="shelter.photo"
                  :src="shelter.photo"
                  :alt="shelter.name"
                  class="w-full h-full object-cover"
                />
                <span v-else>{{ shelter.initial }}</span>
              </div>
              <div class="min-w-0">
                <h1 class="text-3xl font-bold text-heading">{{ shelter.name }}</h1>
                <p class="text-sm text-dark/60 mt-1">{{ shelter.location }} • {{ shelter.region }}</p>
              </div>
            </div>
            <router-link
              :to="`/panel-refugio/${shelter.id}/editar`"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white border border-muted text-sm font-medium text-dark hover:bg-muted transition-colors shrink-0"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
              Editar refugio
            </router-link>
          </div>

          <nav class="flex gap-1 mt-6 border-b border-muted/20 -mx-4 px-4 overflow-x-auto">
            <button
              v-for="tab in TABS"
              :key="tab.key"
              :class="[
                'px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0',
                activeTab === tab.key
                  ? 'text-olive border-olive'
                  : 'text-dark/60 border-transparent hover:text-dark/80'
              ]"
              @click="onTabClick(tab.key)"
            >
              {{ tab.label }}
            </button>
          </nav>
        </div>
      </div>

      <div class="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <ResumenTab
          v-if="activeTab === 'resumen'"
          :shelter="shelter"
          :animals="animals"
          :applications="applications"
          :alerts="alerts"
        />
        <AnimalesTab
          v-if="activeTab === 'animales'"
          :animals="animals"
          :shelter-name="shelter.name"
          :shelter-id="shelter.id"
          :location="shelter.location"
          @refresh="loadData"
        />
        <PostulacionesTab
          v-if="activeTab === 'postulaciones'"
          :applications="applications"
          @refresh="loadData"
        />
        <ConvocatoriasTab
          v-if="activeTab === 'convocatorias'"
          :opportunities="opportunities"
          :shelter-name="shelter.name"
          :shelter-id="shelter.id"
          :shelter-location="shelter.location"
          @refresh="loadData"
        />
        <InscripcionesTab
          v-if="activeTab === 'inscripciones'"
          :shelter-id="shelter.id"
          @refresh="loadData"
        />
        <ApadrinamientosTab
          v-if="activeTab === 'apadrinamientos'"
          :shelter-id="shelter.id"
          @refresh="loadData"
        />
        <AlertasTab
          v-if="activeTab === 'alertas'"
          :alerts="alerts"
          :shelter-id="shelter.id"
          :shelter-name="shelter.name"
          @refresh="loadData"
        />
      </div>

      <ShelterOnboardingModal />
    </template>
  </div>
</template>
