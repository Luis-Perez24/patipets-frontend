<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ShelterRepository } from '@/infrastructure/repositories/ShelterRepository'
import { AnimalRepository } from '@/infrastructure/repositories/AnimalRepository'
import { AdoptionRepository } from '@/infrastructure/repositories/AdoptionRepository'
import { VolunteerRepository } from '@/infrastructure/repositories/VolunteerRepository'
import { GetShelterByIdUseCase } from '@/application/use-cases/shelter/GetShelterByIdUseCase'
import { GetAnimalsByShelterUseCase } from '@/application/use-cases/shelter/GetAnimalsByShelterUseCase'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { tabClass } from '@/utils/tabHelper'
import ResumenTab from '@/components/panel/ResumenTab.vue'
import AnimalesTab from '@/components/panel/AnimalesTab.vue'
import PostulacionesTab from '@/components/panel/PostulacionesTab.vue'
import ConvocatoriasTab from '@/components/panel/ConvocatoriasTab.vue'
import AlertasTab from '@/components/panel/AlertasTab.vue'

const route = useRoute()
const shelterRepo = new ShelterRepository()
const animalRepo = new AnimalRepository()
const adoptionRepo = new AdoptionRepository()
const volunteerRepo = new VolunteerRepository()
const getShelterById = new GetShelterByIdUseCase(shelterRepo)
const getAnimalsByShelter = new GetAnimalsByShelterUseCase(animalRepo)

const shelter = ref(null)
const animals = ref([])
const applications = ref([])
const opportunities = ref([])
const activeTab = ref('resumen')
const loading = ref(true)
const error = ref('')

const TABS = [
  { key: 'resumen', label: 'Resumen' },
  { key: 'animales', label: 'Animales' },
  { key: 'postulaciones', label: 'Postulaciones' },
  { key: 'convocatorias', label: 'Convocatorias' },
  { key: 'alertas', label: 'Alertas' },
]

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    shelter.value = await getShelterById.execute(route.params.shelterId)
    animals.value = await getAnimalsByShelter.execute(route.params.shelterId)

    applications.value = await adoptionRepo.getByShelterId(route.params.shelterId)
    opportunities.value = await volunteerRepo.getByShelterId(route.params.shelterId)
  } catch (e) {
    error.value = e.message || 'Error al cargar datos del refugio.'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)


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

    <template v-else>
      <div class="bg-white border-b border-muted">
        <div class="max-w-6xl mx-auto px-4 pt-6 pb-0">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-14 h-14 rounded-full bg-olive flex items-center justify-center text-white text-xl font-bold shrink-0">
              {{ shelter.initial }}
            </div>
            <div>
              <h1 class="text-2xl font-bold text-heading">{{ shelter.name }}</h1>
              <p class="text-sm text-dark/60">{{ shelter.location }}, {{ shelter.region }}</p>
            </div>
          </div>

          <nav class="flex gap-2 pb-2">
            <button
              v-for="tab in TABS"
              :key="tab.key"
              :class="tabClass(activeTab, tab.key)"
              @click="activeTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </nav>
        </div>
      </div>

      <div class="max-w-6xl mx-auto px-4 pt-6">
        <ResumenTab
          v-if="activeTab === 'resumen'"
          :shelter="shelter"
          :animals="animals"
          :applications="applications"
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
        <AlertasTab
          v-if="activeTab === 'alertas'"
          :shelter-id="shelter.id"
          :shelter-name="shelter.name"
          @refresh="loadData"
        />
      </div>
    </template>
  </div>
</template>
