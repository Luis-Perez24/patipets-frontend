<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ShelterRepository } from '@/infrastructure/repositories/ShelterRepository'
import { AnimalRepository } from '@/infrastructure/repositories/AnimalRepository'
import { AdoptionRepository } from '@/infrastructure/repositories/AdoptionRepository'
import { VolunteerRepository } from '@/infrastructure/repositories/VolunteerRepository'
import ResumenTab from '@/components/panel/ResumenTab.vue'
import AnimalesTab from '@/components/panel/AnimalesTab.vue'
import PostulacionesTab from '@/components/panel/PostulacionesTab.vue'
import ConvocatoriasTab from '@/components/panel/ConvocatoriasTab.vue'

const route = useRoute()
const shelterRepo = new ShelterRepository()
const animalRepo = new AnimalRepository()
const adoptionRepo = new AdoptionRepository()
const volunteerRepo = new VolunteerRepository()

const shelter = ref(null)
const animals = ref([])
const applications = ref([])
const opportunities = ref([])
const activeTab = ref('resumen')
const loading = ref(true)

const TABS = [
  { key: 'resumen', label: 'Resumen' },
  { key: 'animales', label: 'Animales' },
  { key: 'postulaciones', label: 'Postulaciones' },
  { key: 'convocatorias', label: 'Convocatorias' },
]

async function loadData() {
  loading.value = true
  try {
    const allShelters = await shelterRepo.getAll()
    shelter.value = allShelters.find(s => s.id === route.params.shelterId) || null

    const allAnimals = await animalRepo.getAll()
    animals.value = allAnimals.filter(a => a.shelterId === route.params.shelterId)

    applications.value = await adoptionRepo.getByShelterId(route.params.shelterId)
    opportunities.value = await volunteerRepo.getByShelterId(route.params.shelterId)
  } catch {
    // silencio
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

const TAB_CLASS = (key) => [
  'px-5 py-2.5 text-sm font-medium rounded-full transition-colors',
  activeTab.value === key
    ? 'bg-olive text-white'
    : 'text-dark/70 hover:text-dark hover:bg-[#e5e2df]',
].join(' ')
</script>

<template>
  <div class="min-h-screen bg-[#f5f3f0] pb-12">
    <div v-if="loading" class="flex items-center justify-center pt-24">
      <svg class="animate-spin h-8 w-8 text-olive" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>

    <template v-else-if="!shelter">
      <div class="max-w-4xl mx-auto pt-24 px-4 text-center">
        <h1 class="text-2xl font-bold text-[#1c1b1a]">Refugio no encontrado</h1>
        <p class="text-dark/60 mt-2">Verifica que la URL sea correcta.</p>
      </div>
    </template>

    <template v-else>
      <div class="bg-white border-b border-[#e5e2df]">
        <div class="max-w-6xl mx-auto px-4 pt-6 pb-0">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-14 h-14 rounded-full bg-olive flex items-center justify-center text-white text-xl font-bold shrink-0">
              {{ shelter.initial }}
            </div>
            <div>
              <h1 class="text-2xl font-bold text-[#1c1b1a]">{{ shelter.name }}</h1>
              <p class="text-sm text-dark/60">{{ shelter.location }}, {{ shelter.region }}</p>
            </div>
          </div>

          <nav class="flex gap-2 pb-2">
            <button
              v-for="tab in TABS"
              :key="tab.key"
              :class="TAB_CLASS(tab.key)"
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
      </div>
    </template>
  </div>
</template>
