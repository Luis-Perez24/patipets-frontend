<script setup>
import { ref, onMounted } from 'vue'
import { GetPendingAdoptionSolicitudesUseCase } from '@/application/use-cases/admin/GetPendingAdoptionSolicitudesUseCase'
import { useRepositories } from '@/composables/useRepositories'
import DetalleSolicitudAdopcionModal from '@/components/admin/DetalleSolicitudAdopcionModal.vue'

const { admin: adminRepo } = useRepositories()
const getSolicitudesUseCase = new GetPendingAdoptionSolicitudesUseCase(adminRepo)

const solicitudes = ref([])
const loading = ref(true)
const error = ref('')

const selectedSolicitud = ref(null)
const showDetailModal = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  try {
    solicitudes.value = await getSolicitudesUseCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar solicitudes de adopción.'
    solicitudes.value = []
  } finally {
    loading.value = false
  }
}

function openDetail(sol) {
  selectedSolicitud.value = sol
  showDetailModal.value = true
}

function handleModalClose() {
  showDetailModal.value = false
  selectedSolicitud.value = null
}

async function handleUpdated() {
  await load()
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-CL', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-heading">Solicitudes de adopción</h2>
        <p class="text-sm text-dark/50 mt-0.5">Revisa y gestiona las solicitudes de adopción</p>
      </div>
      <button
        class="text-sm text-olive font-medium hover:underline"
        @click="load"
      >
        Actualizar
      </button>
    </div>

    <div v-if="loading" class="flex flex-col gap-3">
      <div v-for="n in 4" :key="n" class="bg-white rounded-xl border border-muted p-5 flex items-start gap-4 animate-pulse">
        <div class="w-11 h-11 rounded-full bg-muted shrink-0" />
        <div class="flex-1 space-y-2">
          <div class="h-4 bg-muted rounded w-1/4" />
          <div class="h-3 bg-muted rounded w-2/3" />
          <div class="h-3 bg-muted rounded w-1/3" />
        </div>
        <div class="h-8 w-24 bg-muted rounded-md shrink-0" />
      </div>
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm flex items-center justify-between">
      <span>{{ error }}</span>
      <button class="text-sm font-semibold underline hover:no-underline" @click="load">Reintentar</button>
    </div>

    <div v-else-if="solicitudes.length === 0" class="bg-white rounded-xl border border-muted p-10 text-center">
      <svg class="w-12 h-12 mx-auto text-dark/20 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      <p class="text-dark/60 font-medium">No hay solicitudes pendientes</p>
      <p class="text-dark/40 text-sm">Todas las solicitudes han sido revisadas</p>
    </div>

    <template v-else>
      <div class="bg-white rounded-xl border border-muted overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-muted/50 text-left text-xs font-bold text-dark/60 uppercase tracking-wider">
              <th scope="col" class="px-4 py-3">Animal</th>
              <th scope="col" class="px-4 py-3">Solicitante</th>
              <th scope="col" class="px-4 py-3">Refugio</th>
              <th scope="col" class="px-4 py-3">Contacto</th>
              <th scope="col" class="px-4 py-3">Fecha Solicitud</th>
              <th scope="col" class="px-4 py-3">Estado</th>
              <th scope="col" class="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-muted">
            <tr v-for="sol in solicitudes" :key="'a-' + sol.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 font-medium text-heading">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0 overflow-hidden">
                    <img v-if="sol.animalFoto" :src="sol.animalFoto" :alt="sol.animalName" class="w-full h-full object-cover" />
                    <span v-else class="text-sky-600 font-bold text-xs">{{ sol.animalName?.[0] || '?' }}</span>
                  </div>
                  <span class="max-w-[120px] truncate" :title="sol.animalName || 'Animal #' + sol.animalId">{{ sol.animalName || 'Animal #' + sol.animalId }}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-dark/70 max-w-[120px] truncate" :title="sol.nombreCompleto">{{ sol.nombreCompleto }}</td>
              <td class="px-4 py-3 text-dark/70 max-w-[120px] truncate" :title="sol.refugioName">{{ sol.refugioName }}</td>
              <td class="px-4 py-3 text-dark/70">{{ sol.numeroContacto }}</td>
              <td class="px-4 py-3 text-dark/50 text-xs">{{ formatDate(sol.fechaCreacion) }}</td>
              <td class="px-4 py-3">
                <span class="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded-full">{{ sol.estado }}</span>
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  class="text-dark/70 hover:bg-dark/5 hover:text-dark text-xs font-semibold px-3 py-1.5 rounded-md transition-colors border border-transparent hover:border-dark/10"
                  @click="openDetail(sol)"
                >
                  Ver detalles
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <DetalleSolicitudAdopcionModal
      :show="showDetailModal"
      :solicitud="selectedSolicitud"
      @close="handleModalClose"
      @updated="handleUpdated"
    />
  </div>
</template>
