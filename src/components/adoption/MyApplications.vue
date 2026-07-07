<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import AppEmptyState from '@/components/ui/AppEmptyState.vue'
import { getAdoptionStatusClass } from '@/utils/statusStyles'
import { GetMyApplicationsUseCase } from '@/application/use-cases/adoption/GetMyApplicationsUseCase'
import { useRepositories } from '@/composables/useRepositories'

const auth = useAuthStore()
const { adoption: repo } = useRepositories()
const useCase = new GetMyApplicationsUseCase(repo)

const applications = ref([])
const loading = ref(true)
const error = ref('')
const selectedApp = ref(null)

onMounted(async () => {
  try {
    const data = await useCase.execute(auth.user?.id)
    applications.value = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } catch (e) {
    error.value = e.message || 'Error al cargar postulaciones.'
  } finally {
    loading.value = false
  }
})

const ITEMS_PER_PAGE = 8
const showAll = ref(false)
const visibleItems = computed(() =>
  showAll.value ? applications.value : applications.value.slice(0, ITEMS_PER_PAGE)
)

function openDetail(app) {
  selectedApp.value = app
}

function closeDetail() {
  selectedApp.value = null
}
</script>

<template>
  <div>
    <h3 class="text-xl font-bold text-heading mb-5">Mis Postulaciones</h3>

    <div v-if="loading" class="flex items-center justify-center py-8">
      <AppSpinner size="sm" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
      {{ error }}
    </div>

    <AppEmptyState
      v-else-if="applications.length === 0"
      title="Sin postulaciones activas"
      description="Aún no has postulado para adoptar a ningún peludito. ¡Hay muchos esperando por una familia!"
      action-text="Explorar catálogo"
      action-to="/catalogo"
      icon="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
    />

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="app in visibleItems"
        :key="app.id"
        class="bg-card-bg rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow"
        @click="openDetail(app)"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0 overflow-hidden">
          <img
            v-if="app.animalFoto"
            :src="app.animalFoto"
            :alt="app.animalName"
            class="w-full h-full object-cover"
          >
          <span v-else class="text-olive font-bold text-sm">{{ app.animalName[0] }}</span>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-semibold text-heading truncate">
            {{ app.animalName }} · {{ app.shelterName }}
          </p>
          <p class="text-xs text-dark/60">Enviada el {{ app.formattedDate }}</p>
        </div>

        <span
          :class="getAdoptionStatusClass(app.status)"
          class="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
        >
          {{ app.statusLabel }}
        </span>
      </div>
    </div>

    <div
      v-if="applications.length > ITEMS_PER_PAGE"
      class="text-center mt-4"
    >
      <button
        v-if="!showAll"
        class="text-sm font-semibold text-olive hover:opacity-80 transition-opacity"
        @click="showAll = true"
      >
        Ver m&aacute;s ({{ applications.length - ITEMS_PER_PAGE }} restantes)
      </button>
      <button
        v-else
        class="text-sm font-semibold text-dark/50 hover:text-dark/70 transition-colors"
        @click="showAll = false"
      >
        Mostrar menos
      </button>
    </div>

    <div
      v-if="selectedApp"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      @click.self="closeDetail"
    >
      <div class="absolute inset-0 bg-black/40" />
      <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 md:p-8">
        <button
          class="absolute top-4 right-4 text-dark/40 hover:text-dark transition-colors"
          @click="closeDetail"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div class="flex items-center gap-4 mb-6">
          <div class="w-14 h-14 rounded-full bg-olive/20 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              v-if="selectedApp.animalFoto"
              :src="selectedApp.animalFoto"
              :alt="selectedApp.animalName"
              class="w-full h-full object-cover"
            >
            <span v-else class="text-olive font-bold text-lg">{{ selectedApp.animalName[0] }}</span>
          </div>
          <div>
            <h3 class="text-lg font-bold text-heading">{{ selectedApp.animalName }}</h3>
            <p class="text-sm text-dark/60">{{ selectedApp.shelterName }}</p>
          </div>
        </div>

        <span
          :class="getAdoptionStatusClass(selectedApp.status)"
          class="text-xs font-semibold px-3 py-1 rounded-full inline-block mb-5"
        >
          {{ selectedApp.statusLabel }}
        </span>

        <div class="space-y-4 text-sm">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Nombre completo</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.userName }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Correo</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.email || auth.user?.email || '—' }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Teléfono</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.phone }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Dirección</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.address }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Tipo de vivienda</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.housingType }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Espacio exterior</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.hasOutdoorSpace || 'No' }}</p>
            </div>
          </div>

          <div v-if="selectedApp.descripcionEspacio">
            <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Descripción del espacio</p>
            <p class="text-heading font-medium mt-0.5">{{ selectedApp.descripcionEspacio }}</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">¿Tiene niños?</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.hasChildren ? 'Sí' : 'No' }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">¿Tiene otras mascotas?</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.hasOtherPets ? 'Sí' : 'No' }}</p>
            </div>
          </div>

          <div v-if="selectedApp.childrenAges">
            <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Edades de los niños</p>
            <p class="text-heading font-medium mt-0.5">{{ selectedApp.childrenAges }}</p>
          </div>

          <div v-if="selectedApp.otherPetsDetail">
            <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Detalle de otras mascotas</p>
            <p class="text-heading font-medium mt-0.5">{{ selectedApp.otherPetsDetail }}</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Horas solo</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.hoursAlone }} hrs/día</p>
            </div>
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Cuidado en vacaciones</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedApp.caretaker }}</p>
            </div>
          </div>

          <div>
            <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Nivel de actividad</p>
            <p class="text-heading font-medium mt-0.5">{{ selectedApp.nivelActividad }}</p>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-muted">
          <p class="text-xs text-dark/40">Postulación enviada el {{ selectedApp.formattedDate }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
