<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { GetSheltersUseCase } from '@/application/use-cases/shelter/GetSheltersUseCase'
import { useRepositories } from '@/composables/useRepositories'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import ShelterListingCard from '@/components/shelter/ShelterListingCard.vue'
import ShelterMapView from '@/components/shelter/ShelterMapView.vue'
import DashboardStats from '@/components/public/DashboardStats.vue'
import { getRegiones, getComunasByRegion } from '@/utils/comunas'

const route = useRoute()
const { shelter: repo } = useRepositories()
const useCase = new GetSheltersUseCase(repo)

const shelters = ref([])
const loading = ref(true)
const error = ref('')
const activeTab = ref(route.query.tab === 'mapa' ? 'mapa' : 'lista')

const search = ref('')
const filterRegion = ref('')
const filterComuna = ref('')
const filterHasAnimals = ref(false)
const sortBy = ref('name_asc')

const regiones = getRegiones()
const comunas = computed(() => filterRegion.value ? getComunasByRegion(filterRegion.value) : [])

const filteredShelters = computed(() => {
  let result = shelters.value
  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase()
    result = result.filter(s =>
      (s.name || '').toLowerCase().includes(q) ||
      (s.address || '').toLowerCase().includes(q) ||
      (s.comuna || '').toLowerCase().includes(q)
    )
  }
  if (filterRegion.value) {
    result = result.filter(s => s.region === filterRegion.value)
  }
  if (filterComuna.value) {
    result = result.filter(s => s.comuna === filterComuna.value)
  }
  if (filterHasAnimals.value) {
    result = result.filter(s => (s.animalCount || 0) > 0)
  }
  const sorted = [...result]
  if (sortBy.value === 'name_asc') {
    sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
  } else if (sortBy.value === 'name_desc') {
    sorted.sort((a, b) => (b.name || '').localeCompare(a.name || ''))
  } else if (sortBy.value === 'region_asc') {
    sorted.sort((a, b) => (a.region || '').localeCompare(b.region || ''))
  } else if (sortBy.value === 'animals_desc') {
    sorted.sort((a, b) => (b.animalCount || 0) - (a.animalCount || 0))
  }
  return sorted
})

function clearFilters() {
  search.value = ''
  filterRegion.value = ''
  filterComuna.value = ''
  filterHasAnimals.value = false
  sortBy.value = 'name_asc'
}

onMounted(async () => {
  try {
    shelters.value = await useCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar refugios.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-7xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <div class="mb-8">
        <h1 class="text-3xl md:text-4xl font-extrabold text-olive">Refugios</h1>
        <p class="mt-2 text-dark text-lg">
          Conoce los refugios registrados en la plataforma y los animales que esperan un hogar.
        </p>
      </div>

      <DashboardStats class="mb-8" />

      <div v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm mb-6">
        {{ error }}
      </div>

      <div v-if="!loading && shelters.length > 0" class="flex flex-col sm:flex-row gap-3 mb-4 flex-wrap">
        <div class="relative flex-1 min-w-[200px]">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            v-model="search"
            type="search"
            placeholder="Buscar por nombre, dirección o comuna…"
            class="w-full rounded-md border border-muted bg-white pl-9 pr-4 py-2 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
          />
        </div>
        <select
          v-model="filterRegion"
          class="rounded-md border border-muted bg-white px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none"
          @change="filterComuna = ''"
        >
          <option value="">Todas las regiones</option>
          <option v-for="r in regiones" :key="r" :value="r">{{ r }}</option>
        </select>
        <select
          v-model="filterComuna"
          :disabled="!filterRegion"
          class="rounded-md border border-muted bg-white px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none disabled:opacity-50"
        >
          <option value="">Todas las comunas</option>
          <option v-for="c in comunas" :key="c" :value="c">{{ c }}</option>
        </select>
        <label class="inline-flex items-center gap-2 text-sm text-heading px-3 py-2 border border-muted rounded-md bg-white cursor-pointer">
          <input v-model="filterHasAnimals" type="checkbox" class="accent-olive">
          Con animales
        </label>
        <select
          v-model="sortBy"
          class="rounded-md border border-muted bg-white px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none"
        >
          <option value="name_asc">Nombre A-Z</option>
          <option value="name_desc">Nombre Z-A</option>
          <option value="region_asc">Por región</option>
          <option value="animals_desc">Más animales primero</option>
        </select>
        <button
          v-if="search || filterRegion || filterComuna || filterHasAnimals"
          class="text-sm text-olive font-medium px-3 hover:underline"
          @click="clearFilters"
        >
          Limpiar
        </button>
      </div>

      <div v-if="!loading && shelters.length > 0" class="flex gap-2 mb-6 border-b border-muted/30">
        <button
          class="px-4 py-2 text-sm font-medium border-b-2 transition-colors"
          :class="activeTab === 'lista'
            ? 'text-olive border-olive'
            : 'text-dark/60 border-transparent hover:text-dark/80'"
          @click="activeTab = 'lista'"
        >
          Lista
        </button>
        <button
          class="px-4 py-2 text-sm font-medium border-b-2 transition-colors"
          :class="activeTab === 'mapa'
            ? 'text-olive border-olive'
            : 'text-dark/60 border-transparent hover:text-dark/80'"
          @click="activeTab = 'mapa'"
        >
          Mapa
        </button>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-32">
        <AppSpinner size="lg" />
      </div>

      <div v-else-if="shelters.length === 0" class="text-center py-32">
        <p class="text-lg text-dark/60">No hay refugios registrados aún.</p>
      </div>

      <div v-else-if="filteredShelters.length === 0" class="text-center py-16">
        <p class="text-lg text-dark/60">No hay refugios que coincidan con los filtros.</p>
        <button
          class="mt-4 text-sm font-semibold text-olive hover:underline"
          @click="clearFilters"
        >
          Limpiar filtros
        </button>
      </div>

      <div v-else-if="activeTab === 'lista'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <ShelterListingCard
          v-for="shelter in filteredShelters"
          :key="shelter.id"
          :shelter="shelter"
        />
      </div>

      <div v-else>
        <ShelterMapView :shelters="filteredShelters" />
      </div>
    </div>
  </main>
</template>
