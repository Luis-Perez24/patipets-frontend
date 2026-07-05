<script setup>
import { ref, computed, onMounted } from 'vue'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { getShelterRequestStatusClass } from '@/utils/statusStyles'
import { GetMyShelterRequestsUseCase } from '@/application/use-cases/shelter/GetMyShelterRequestsUseCase'
import { useRepositories } from '@/composables/useRepositories'

const { shelter: repo } = useRepositories()
const useCase = new GetMyShelterRequestsUseCase(repo)

const requests = ref([])
const loading = ref(true)
const error = ref('')
const selectedRequest = ref(null)

onMounted(async () => {
  try {
    requests.value = await useCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar solicitudes.'
  } finally {
    loading.value = false
  }
})

const ITEMS_PER_PAGE = 8
const showAll = ref(false)
const visibleItems = computed(() =>
  showAll.value ? requests.value : requests.value.slice(0, ITEMS_PER_PAGE)
)

function openDetail(req) {
  selectedRequest.value = req
}

function closeDetail() {
  selectedRequest.value = null
}
</script>

<template>
  <div>
    <h3 class="text-xl font-bold text-heading mb-5">Mis Solicitudes de Refugio</h3>

    <div v-if="loading" class="flex items-center justify-center py-8">
      <AppSpinner size="sm" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
      {{ error }}
    </div>

    <div v-else-if="requests.length === 0" class="bg-card-bg rounded-xl p-6 text-center">
      <p class="text-dark/60">Aún no has solicitado registrar un refugio.</p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="req in visibleItems"
        :key="req.id"
        class="bg-card-bg rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow"
        @click="openDetail(req)"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0 overflow-hidden">
          <img
            v-if="req.foto"
            :src="req.foto"
            :alt="req.nombre"
            class="w-full h-full object-cover"
          >
          <span v-else class="text-olive font-bold text-sm">{{ req.nombre[0] }}</span>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-semibold text-heading truncate">
            Solicitud de Refugio: {{ req.nombre }}
          </p>
          <p class="text-xs text-dark/60">Enviada el {{ req.formattedDate }}</p>
        </div>

        <span
          :class="getShelterRequestStatusClass(req.status)"
          class="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
        >
          {{ req.statusLabel }}
        </span>
      </div>
    </div>

    <div
      v-if="requests.length > ITEMS_PER_PAGE"
      class="text-center mt-4"
    >
      <button
        v-if="!showAll"
        class="text-sm font-semibold text-olive hover:opacity-80 transition-opacity"
        @click="showAll = true"
      >
        Ver m&aacute;s ({{ requests.length - ITEMS_PER_PAGE }} restantes)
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
      v-if="selectedRequest"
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
              v-if="selectedRequest.foto"
              :src="selectedRequest.foto"
              :alt="selectedRequest.nombre"
              class="w-full h-full object-cover"
            >
            <span v-else class="text-olive font-bold text-lg">{{ selectedRequest.nombre[0] }}</span>
          </div>
          <div>
            <h3 class="text-lg font-bold text-heading">{{ selectedRequest.nombre }}</h3>
            <p class="text-sm text-dark/60">Solicitud de Refugio</p>
          </div>
        </div>

        <span
          :class="getShelterRequestStatusClass(selectedRequest.status)"
          class="text-xs font-semibold px-3 py-1 rounded-full inline-block mb-5"
        >
          {{ selectedRequest.statusLabel }}
        </span>

        <div class="space-y-4 text-sm">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Nombre del refugio</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedRequest.nombre }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Capacidad</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedRequest.capacidad }} animales</p>
            </div>
          </div>

          <div>
            <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Dirección</p>
            <p class="text-heading font-medium mt-0.5">{{ selectedRequest.direccion }}</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Región</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedRequest.region }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Comuna</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedRequest.comuna }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Correo electrónico</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedRequest.email }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Número de contacto</p>
              <p class="text-heading font-medium mt-0.5">{{ selectedRequest.numeroContacto }}</p>
            </div>
          </div>

          <div v-if="selectedRequest.descripcion">
            <p class="text-xs font-semibold text-dark/50 uppercase tracking-wide">Descripción</p>
            <p class="text-heading font-medium mt-0.5">{{ selectedRequest.descripcion }}</p>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-muted">
          <p class="text-xs text-dark/40">Solicitud enviada el {{ selectedRequest.formattedDate }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
