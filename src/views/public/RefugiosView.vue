<script setup>
import { ref, onMounted } from 'vue'
import { GetSheltersUseCase } from '@/application/use-cases/shelter/GetSheltersUseCase'
import { useRepositories } from '@/composables/useRepositories'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import ShelterListingCard from '@/components/shelter/ShelterListingCard.vue'
import ShelterMapView from '@/components/shelter/ShelterMapView.vue'

const { shelter: repo } = useRepositories()
const useCase = new GetSheltersUseCase(repo)

const shelters = ref([])
const loading = ref(true)
const error = ref('')
const activeTab = ref('lista')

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

      <div v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm mb-6">
        {{ error }}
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

      <div v-else-if="activeTab === 'lista'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <ShelterListingCard
          v-for="shelter in shelters"
          :key="shelter.id"
          :shelter="shelter"
        />
      </div>

      <div v-else>
        <ShelterMapView :shelters="shelters" />
      </div>
    </div>
  </main>
</template>
