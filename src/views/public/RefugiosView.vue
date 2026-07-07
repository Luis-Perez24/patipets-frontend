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
      <div class="animate-fade-up flex flex-col gap-3 mb-10 items-center text-center max-w-2xl mx-auto mt-4">
        <div class="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-olive/10 border border-olive/20 mb-2">
          <span class="text-xs font-bold text-olive uppercase tracking-wider">Nuestra Red</span>
        </div>
        <h1 class="font-display text-4xl md:text-5xl font-semibold text-heading -tracking-[0.02em] leading-tight">
          Refugios de <span class="text-olive italic">PatiPets</span>
        </h1>
        <p class="text-dark/70 text-lg">
          Descubre y apoya a las organizaciones que trabajan día a día por el bienestar animal. Conoce los refugios registrados y encuentra a tu próximo compañero.
        </p>
      </div>

      <div v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm mb-6">
        {{ error }}
      </div>

      <div v-if="!loading && shelters.length > 0" class="bg-white p-4 rounded-2xl shadow-sm border border-black/5 flex flex-col lg:flex-row gap-4 mb-8">
        <div class="relative flex-1 min-w-[200px]">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            v-model="search"
            type="search"
            placeholder="Buscar por nombre, dirección o comuna…"
            class="w-full rounded-xl border border-muted bg-cream/30 pl-10 pr-4 py-2.5 text-sm text-heading placeholder:text-dark/40 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive focus:bg-white transition-all"
          />
        </div>
        
        <div class="flex flex-col sm:flex-row gap-3">
          <div class="relative">
            <select
              v-model="filterRegion"
              class="w-full sm:w-auto rounded-xl border border-muted bg-cream/30 px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive focus:bg-white transition-all appearance-none pr-9 cursor-pointer"
              @change="filterComuna = ''"
            >
              <option value="">Todas las regiones</option>
              <option v-for="r in regiones" :key="r" :value="r">{{ r }}</option>
            </select>
            <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <div class="relative">
            <select
              v-model="filterComuna"
              :disabled="!filterRegion"
              class="w-full sm:w-auto rounded-xl border border-muted bg-cream/30 px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive focus:bg-white transition-all appearance-none pr-9 cursor-pointer disabled:opacity-50"
            >
              <option value="">Todas las comunas</option>
              <option v-for="c in comunas" :key="c" :value="c">{{ c }}</option>
            </select>
            <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <label class="flex items-center gap-2 text-sm text-heading px-4 py-2.5 border border-muted rounded-xl bg-cream/30 cursor-pointer hover:bg-cream/50 transition-colors">
            <input v-model="filterHasAnimals" type="checkbox" class="w-4 h-4 rounded border-gray-300 text-olive focus:ring-olive accent-olive">
            Con animales
          </label>
          <div class="relative">
            <select
              v-model="sortBy"
              class="w-full sm:w-auto rounded-xl border border-muted bg-cream/30 px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive focus:bg-white transition-all appearance-none pr-9 cursor-pointer"
            >
              <option value="name_asc">Nombre A-Z</option>
              <option value="name_desc">Nombre Z-A</option>
              <option value="region_asc">Por región</option>
              <option value="animals_desc">Más animales primero</option>
            </select>
            <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <button
            :class="[
              'text-sm text-olive font-bold px-3 py-2.5 hover:bg-olive/10 rounded-xl transition-colors shrink-0',
              (search || filterRegion || filterComuna || filterHasAnimals) ? 'visible opacity-100' : 'invisible opacity-0 pointer-events-none'
            ]"
            @click="clearFilters"
          >
            Limpiar
          </button>
        </div>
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

      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="n in 6" :key="n" class="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse border border-black/5">
          <div class="h-48 bg-muted/60 w-full"></div>
          <div class="p-5 flex flex-col gap-3">
            <div class="h-6 bg-muted/60 rounded-md w-3/4"></div>
            <div class="h-4 bg-muted/60 rounded-md w-1/2"></div>
            <div class="flex gap-2 mt-2">
              <div class="h-6 bg-muted/60 rounded-full w-16"></div>
              <div class="h-6 bg-muted/60 rounded-full w-20"></div>
            </div>
          </div>
        </div>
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
