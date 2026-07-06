<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { GetCatalogUseCase } from '@/application/use-cases/catalog/GetCatalogUseCase'
import { useRepositories } from '@/composables/useRepositories'
import CatalogoFilter from '@/components/catalog/CatalogoFilter.vue'
import SearchBar from '@/components/catalog/SearchBar.vue'
import AnimalCard from '@/components/catalog/AnimalCard.vue'
import CatalogPagination from '@/components/catalog/CatalogPagination.vue'

const ITEMS_PER_PAGE = 6
const SEARCH_DEBOUNCE_MS = 300
const route = useRoute()

const { animal: repo } = useRepositories()
const useCase = new GetCatalogUseCase(repo)

const animals = ref([])
const totalCount = ref(0)
const loading = ref(false)
const error = ref('')
const searchQuery = ref('')
const currentPage = ref(1)
const showFilters = ref(false)
const gridTop = ref(null)

const filters = ref({
  species: '',
  location: '',
  size: [],
  ageGroup: '',
  shelterName: route.query.shelter || '',
})

const activeFilterCount = ref(0)

const totalPages = ref(1)
let controller = null
let unmounted = false
let searchDebounceHandle = null

onUnmounted(() => {
  unmounted = true
  controller?.abort()
  clearTimeout(searchDebounceHandle)
})

async function loadAnimals() {
  if (loading.value) return
  controller?.abort()
  controller = new AbortController()
  loading.value = true
  error.value = ''
  try {
    const all = await useCase.execute(
      { ...filters.value, search: searchQuery.value },
      { signal: controller.signal },
    )
    if (unmounted) return
    totalCount.value = all.length
    totalPages.value = Math.max(1, Math.ceil(all.length / ITEMS_PER_PAGE))
    const start = (currentPage.value - 1) * ITEMS_PER_PAGE
    animals.value = all.slice(start, start + ITEMS_PER_PAGE)
    if (animals.value.length === 0 && currentPage.value > 1) {
      currentPage.value = 1
      loading.value = false
      return loadAnimals()
    }
  } catch (e) {
    if (e?.name === 'AbortError') return
    error.value = e.message || 'Error al cargar el catálogo.'
  } finally {
    if (!unmounted) loading.value = false
  }
}

function countActiveFilters(f) {
  let count = 0
  if (f.species) count++
  if (f.location) count++
  if (f.size?.length) count += f.size.length
  if (f.ageGroup) count++
  return count
}

function applyFilters(newFilters) {
  filters.value = { ...newFilters }
  activeFilterCount.value = countActiveFilters(filters.value)
  currentPage.value = 1
  loadAnimals()
}

function clearFilters() {
  filters.value = { species: '', location: '', size: [], ageGroup: '', shelterName: '' }
  activeFilterCount.value = 0
  searchQuery.value = ''
  currentPage.value = 1
  loadAnimals()
}

function goToPage(page) {
  currentPage.value = page
  loadAnimals()
  gridTop.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

watch(searchQuery, () => {
  clearTimeout(searchDebounceHandle)
  searchDebounceHandle = setTimeout(() => {
    currentPage.value = 1
    loadAnimals()
  }, SEARCH_DEBOUNCE_MS)
})

onMounted(loadAnimals)
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-7xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <div class="flex flex-col lg:flex-row gap-8">
        <CatalogoFilter
          :filters="filters"
          @apply="applyFilters"
          @clear="clearFilters"
        />

        <div ref="gridTop" class="flex-1 flex flex-col gap-6">
          <div class="animate-fade-up flex flex-col gap-2">
            <h1 class="font-display text-3xl md:text-4xl font-semibold text-heading -tracking-[0.02em]">
              Encuentra a tu nuevo mejor <span class="text-olive italic">amigo</span>
            </h1>
            <p class="text-dark/70 text-sm md:text-base">
              <template v-if="!loading && !error">{{ totalCount }} animales esperando un hogar.</template>
            </p>
          </div>

          <div class="flex items-center gap-4 flex-wrap">
            <SearchBar v-model="searchQuery" />
            <button
              @click="showFilters = !showFilters"
              class="lg:hidden relative text-sm font-semibold text-olive border border-olive rounded-full px-4 py-2 hover:bg-olive hover:text-white transition-colors"
            >
              {{ showFilters ? 'Ocultar filtros' : 'Mostrar filtros' }}
              <span
                v-if="activeFilterCount > 0"
                class="ml-1.5 inline-flex items-center justify-center w-5 h-5 text-xs rounded-full bg-olive text-white"
              >
                {{ activeFilterCount }}
              </span>
            </button>
          </div>

          <div v-if="showFilters" class="lg:hidden">
            <CatalogoFilter
              :filters="filters"
              @apply="applyFilters"
              @clear="clearFilters"
            />
          </div>

          <div v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
            {{ error }}
          </div>

          <div v-else-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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

          <div v-else-if="animals.length === 0" class="bg-white rounded-2xl border border-black/5 p-12 text-center flex flex-col items-center justify-center shadow-sm">
            <div class="w-20 h-20 bg-olive/10 text-olive rounded-full flex items-center justify-center mb-4">
              <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <h3 class="text-xl font-bold text-heading mb-2">No encontramos animales</h3>
            <p class="text-dark/60 mb-6 max-w-md">Prueba ajustando los filtros de búsqueda o cambiando la región para ver más resultados.</p>
            <button
              @click="clearFilters"
              class="bg-olive hover:bg-olive/90 text-white active:scale-95 text-sm font-semibold px-6 py-2.5 rounded-full transition-all duration-300 shadow-sm hover:shadow-md"
            >
              Limpiar todos los filtros
            </button>
          </div>

          <TransitionGroup
            v-else
            tag="div"
            name="card-in"
            appear
            class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimalCard
              v-for="(animal, idx) in animals"
              :key="animal.id"
              :animal="animal"
              :style="{ transitionDelay: `${idx * 50}ms` }"
            />
          </TransitionGroup>

          <CatalogPagination
            :current-page="currentPage"
            :total-pages="totalPages"
            @page-change="goToPage"
          />
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.card-in-enter-active {
  transition: all 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.card-in-enter-from {
  opacity: 0;
  transform: translateY(16px) scale(0.98);
}
.card-in-move {
  transition: transform 0.4s ease;
}
</style>
