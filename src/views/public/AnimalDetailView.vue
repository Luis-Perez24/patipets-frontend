<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GetAnimalDetailUseCase } from '@/application/use-cases/catalog/GetAnimalDetailUseCase'
import { GetCatalogUseCase } from '@/application/use-cases/catalog/GetCatalogUseCase'
import { GetShelterByIdUseCase } from '@/application/use-cases/shelter/GetShelterByIdUseCase'
import { useRepositories } from '@/composables/useRepositories'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import AnimalHero from '@/components/catalog/AnimalHero.vue'
import AnimalStory from '@/components/catalog/AnimalStory.vue'
import AnimalHealth from '@/components/catalog/AnimalHealth.vue'
import ShelterCard from '@/components/catalog/ShelterCard.vue'
import SuggestedAnimals from '@/components/catalog/SuggestedAnimals.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const route = useRoute()
const router = useRouter()
const { animal: repo, shelter: shelterRepo } = useRepositories()
const detailUseCase = new GetAnimalDetailUseCase(repo)
const catalogUseCase = new GetCatalogUseCase(repo)
const shelterUseCase = new GetShelterByIdUseCase(shelterRepo)

const animal = ref(null)
const suggestions = ref([])
const loading = ref(true)
const error = ref('')
const currentPhoto = ref(null)
const slideDir = ref('next')
const currentPhotoIndex = computed(() => {
  if (!currentPhoto.value || !animal.value?.photos) return -1
  return animal.value.photos.indexOf(currentPhoto.value)
})

function nextPhoto() {
  if (!animal.value?.photos) return
  const idx = currentPhotoIndex.value
  if (idx < animal.value.photos.length - 1) {
    slideDir.value = 'next'
    currentPhoto.value = animal.value.photos[idx + 1]
  }
}

function prevPhoto() {
  if (!animal.value?.photos) return
  const idx = currentPhotoIndex.value
  if (idx > 0) {
    slideDir.value = 'prev'
    currentPhoto.value = animal.value.photos[idx - 1]
  }
}

function openPhoto(photo) {
  slideDir.value = 'next'
  currentPhoto.value = photo
}

function closeModal() {
  currentPhoto.value = null
}

function onKeyDown(e) {
  if (!currentPhoto.value) return
  if (e.key === 'Escape') closeModal()
  if (e.key === 'ArrowRight') nextPhoto()
  if (e.key === 'ArrowLeft') prevPhoto()
}

async function loadAnimal() {
  loading.value = true
  error.value = ''
  try {
    animal.value = await detailUseCase.execute(route.params.id)
    if (!animal.value) {
      error.value = 'Animal no encontrado.'
      return
    }
    if (animal.value.shelterId) {
      try {
        const shelter = await shelterUseCase.execute(animal.value.shelterId)
        animal.value.shelterName = shelter.name
        animal.value.location = shelter.location
        animal.value.shelterAddress = shelter.address
        animal.value.shelterRegion = shelter.region
        animal.value.shelterComuna = shelter.comuna
        animal.value.shelterPhone = shelter.phone
        animal.value.shelterEmail = shelter.email
        animal.value.shelterPhoto = shelter.photo
        animal.value.shelterLat = shelter.latitud
        animal.value.shelterLng = shelter.longitud
      } catch {
        // shelter no encontrado, se mantienen valores vacíos
      }
    }
    const all = await catalogUseCase.execute()
    suggestions.value = all
      .filter(a => a.id !== animal.value.id)
      .slice(0, 3)
  } catch {
    error.value = 'Error al cargar la información del animal.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKeyDown)
  loadAnimal()
})
onUnmounted(() => {
  document.removeEventListener('keydown', onKeyDown)
})
watch(() => route.params.id, loadAnimal)

const showNoDisponibleModal = ref(false)

function onAdoptar() {
  if (animal.value.status?.toLowerCase() === 'en proceso') {
    showNoDisponibleModal.value = true
    return
  }
  router.push(`/adoptar/${animal.value.id}`)
}

function onApadrinar(animal) {
  router.push(`/apadrinar/${animal.id}`)
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-7xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <div v-if="loading" class="flex items-center justify-center py-32">
        <AppSpinner size="lg" />
      </div>

      <div v-else-if="error" class="text-center py-32">
        <p class="text-lg text-dark/60">{{ error }}</p>
      </div>

      <template v-else-if="animal">
        <AnimalHero
          :animal="animal"
          @adoptar="onAdoptar"
          @apadrinar="onApadrinar"
        />

        <div
          v-if="animal.photos?.length > 1"
          class="mt-4 flex gap-2 overflow-x-auto pb-2"
        >
          <button
            v-for="(photo, idx) in animal.photos"
            :key="idx"
            type="button"
            :aria-label="`Ver foto ${idx + 1} de ${animal.name}`"
            class="shrink-0 rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-105 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive/40"
            :class="photo === currentPhoto ? 'border-olive ring-2 ring-olive/40' : 'border-muted'"
            @click="openPhoto(photo)"
          >
            <img
              :src="photo"
              :alt="`${animal.name} ${idx + 1}`"
              class="w-24 h-24 object-cover"
            />
          </button>
        </div>

        <div class="mt-10 grid lg:grid-cols-3 gap-8">
          <div class="lg:col-span-2 flex flex-col gap-10">
            <AnimalStory :animal="animal" />
            <AnimalHealth :animal="animal" />
          </div>

          <div>
            <ShelterCard :animal="animal" />
          </div>
        </div>

        <div class="mt-16">
          <SuggestedAnimals :animals="suggestions" />
        </div>
      </template>
    </div>

    <Transition name="lightbox-backdrop" appear>
      <div
        v-if="currentPhoto"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
        @click="closeModal"
      >
        <button
          class="absolute top-4 right-4 text-white/80 hover:text-white transition-colors z-10"
          @click.stop="closeModal"
        >
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <button
          v-if="currentPhotoIndex > 0"
          class="absolute left-4 text-white/80 hover:text-white transition-colors z-10"
          @click.stop="prevPhoto"
        >
          <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <Transition :name="slideDir === 'next' ? 'lightbox-slide-left' : 'lightbox-slide-right'" mode="out-in">
          <img
            :key="currentPhoto"
            :src="currentPhoto"
            alt="Foto del animal"
            class="max-w-2xl max-h-[80vh] w-full h-full object-contain p-4"
            @click.stop
          />
        </Transition>

        <span
          v-if="animal?.photos?.length > 1"
          class="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/80 text-sm font-medium bg-black/30 px-3 py-1 rounded-full"
        >
          {{ currentPhotoIndex + 1 }} / {{ animal.photos.length }}
        </span>

        <button
          v-if="currentPhotoIndex < (animal?.photos?.length ?? 0) - 1"
          class="absolute right-4 text-white/80 hover:text-white transition-colors z-10"
          @click.stop="nextPhoto"
        >
          <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </Transition>

    <ConfirmModal
      :show="showNoDisponibleModal"
      title="Animal no disponible"
      :message="`${animal?.name} ya está en proceso de adopción y no acepta más postulaciones por ahora.`"
      confirm-text="Entendido"
      cancel-text="Entendido"
      @confirm="showNoDisponibleModal = false"
      @cancel="showNoDisponibleModal = false"
    />
  </main>
</template>

<style scoped>
.lightbox-backdrop-enter-active,
.lightbox-backdrop-leave-active {
  transition: opacity 0.2s ease;
}
.lightbox-backdrop-enter-from,
.lightbox-backdrop-leave-to {
  opacity: 0;
}

.lightbox-slide-left-enter-active,
.lightbox-slide-left-leave-active,
.lightbox-slide-right-enter-active,
.lightbox-slide-right-leave-active {
  transition: all 0.25s ease;
}
.lightbox-slide-left-enter-from {
  opacity: 0;
  transform: translateX(24px);
}
.lightbox-slide-left-leave-to {
  opacity: 0;
  transform: translateX(-24px);
}
.lightbox-slide-right-enter-from {
  opacity: 0;
  transform: translateX(-24px);
}
.lightbox-slide-right-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
</style>
