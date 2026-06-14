<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { AnimalRepository } from '@/infrastructure/repositories/AnimalRepository'
import { GetCatalogUseCase } from '@/application/use-cases/catalog/GetCatalogUseCase'
import CatalogoFilter from '@/components/catalog/CatalogoFilter.vue'
import SearchBar from '@/components/catalog/SearchBar.vue'
import AnimalCard from '@/components/catalog/AnimalCard.vue'
import CatalogPagination from '@/components/catalog/CatalogPagination.vue'

const ITEMS_PER_PAGE = 6
const route = useRoute()

const repo = new AnimalRepository()
const useCase = new GetCatalogUseCase(repo)

const animals = ref([])
const loading = ref(true)
const searchQuery = ref('')
const currentPage = ref(1)
const showFilters = ref(false)

const filters = ref({
  species: '',
  location: '',
  size: [],
  ageGroup: '',
  shelterName: route.query.shelter || '',
})

const totalPages = ref(1)

async function loadAnimals() {
  loading.value = true
  try {
    const all = await useCase.execute({
      ...filters.value,
      search: searchQuery.value,
    })
    totalPages.value = Math.max(1, Math.ceil(all.length / ITEMS_PER_PAGE))
    const start = (currentPage.value - 1) * ITEMS_PER_PAGE
    animals.value = all.slice(start, start + ITEMS_PER_PAGE)
    if (animals.value.length === 0 && currentPage.value > 1) {
      currentPage.value = 1
      return loadAnimals()
    }
  } catch (e) {
    console.error('Error al cargar catálogo:', e)
  } finally {
    loading.value = false
  }
}

function applyFilters(newFilters) {
  filters.value = { ...newFilters }
  currentPage.value = 1
  loadAnimals()
}

function clearFilters() {
  filters.value = { species: '', location: '', size: [], ageGroup: '', shelterName: '' }
  searchQuery.value = ''
  currentPage.value = 1
  loadAnimals()
}

watch(searchQuery, () => {
  currentPage.value = 1
  loadAnimals()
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

        <div class="flex-1 flex flex-col gap-6">
          <div class="flex items-center gap-4 flex-wrap">
            <SearchBar v-model="searchQuery" />
            <button
              @click="showFilters = !showFilters"
              class="lg:hidden text-sm font-semibold text-olive border border-olive rounded-full px-4 py-2 hover:bg-olive hover:text-white transition-colors"
            >
              {{ showFilters ? 'Ocultar filtros' : 'Mostrar filtros' }}
            </button>
          </div>

          <div v-if="showFilters" class="lg:hidden">
            <CatalogoFilter
              :filters="filters"
              @apply="applyFilters"
              @clear="clearFilters"
            />
          </div>

          <div v-if="loading" class="flex items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
          </div>

          <div v-else-if="animals.length === 0" class="text-center py-20">
            <p class="text-lg text-dark/60">No encontramos animales con esos filtros.</p>
            <button
              @click="clearFilters"
              class="mt-4 text-sm font-semibold text-olive hover:underline"
            >
              Limpiar filtros
            </button>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimalCard v-for="animal in animals" :key="animal.id" :animal="animal" />
          </div>

          <CatalogPagination
            :current-page="currentPage"
            :total-pages="totalPages"
            @page-change="currentPage = $event; loadAnimals()"
          />
        </div>
      </div>
    </div>
  </main>
</template>
