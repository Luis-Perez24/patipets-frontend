<script setup>
import { ref, onMounted } from 'vue'
import { ShelterRepository } from '@/infrastructure/repositories/ShelterRepository'
import { AdminRepository } from '@/infrastructure/repositories/AdminRepository'
import { GetPendingShelterRequestsUseCase } from '@/application/use-cases/shelter/GetPendingShelterRequestsUseCase'
import { GetPendingSolicitudesUseCase } from '@/application/use-cases/admin/GetPendingSolicitudesUseCase'
import { ReviewShelterRequestUseCase } from '@/application/use-cases/shelter/ReviewShelterRequestUseCase'

const shelterRepo = new ShelterRepository()
const adminRepo = new AdminRepository()
const getShelterUseCase = new GetPendingShelterRequestsUseCase(shelterRepo)
const getSolicitudesUseCase = new GetPendingSolicitudesUseCase(adminRepo)
const reviewUseCase = new ReviewShelterRequestUseCase(shelterRepo)

const shelterRequests = ref([])
const otherSolicitudes = ref([])
const loading = ref(true)
const processing = ref(null)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [shelterReqs, solicitudes] = await Promise.all([
      getShelterUseCase.execute(),
      getSolicitudesUseCase.execute(),
    ])
    shelterRequests.value = shelterReqs
    const shelterIds = new Set(shelterReqs.map(r => r.id))
    otherSolicitudes.value = solicitudes.filter(s => !shelterIds.has(s.id))
  } catch (e) {
    error.value = e.message || 'Error al cargar solicitudes.'
  } finally {
    loading.value = false
  }
}

async function handleApproveShelter(req) {
  processing.value = req.id
  error.value = ''
  try {
    await reviewUseCase.approve(req.id)
    shelterRequests.value = shelterRequests.value.filter(r => r.id !== req.id)
  } catch (e) {
    error.value = e.message || 'Error al aprobar solicitud.'
  } finally {
    processing.value = null
  }
}

async function handleRejectShelter(req) {
  processing.value = req.id
  error.value = ''
  try {
    await reviewUseCase.reject(req.id)
    shelterRequests.value = shelterRequests.value.filter(r => r.id !== req.id)
  } catch (e) {
    error.value = e.message || 'Error al rechazar solicitud.'
  } finally {
    processing.value = null
  }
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
      <h2 class="text-xl font-bold text-heading">
        Solicitudes pendientes
        ({{ shelterRequests.length + otherSolicitudes.length }})
      </h2>
      <button
        class="text-sm text-olive font-medium hover:underline"
        @click="load"
      >
        Actualizar
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ error }}
    </div>

    <div v-else-if="shelterRequests.length === 0 && otherSolicitudes.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">No hay solicitudes pendientes.</p>
    </div>

    <template v-else>
      <div class="bg-white rounded-xl border border-muted p-5">
        <h3 class="font-bold text-heading mb-3 flex items-center gap-2">
          Refugios
          <span class="bg-olive/10 text-olive text-xs font-semibold px-2 py-0.5 rounded-full">{{ shelterRequests.length }}</span>
        </h3>

        <div v-if="shelterRequests.length === 0" class="text-sm text-dark/50 py-2">
          No hay solicitudes de refugio pendientes.
        </div>

        <div v-else class="flex flex-col gap-3">
          <div
            v-for="req in shelterRequests"
            :key="'s-' + req.id"
            class="border border-muted rounded-lg p-4"
          >
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
                <span class="text-olive font-bold text-base">{{ req.nombre[0] }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 class="font-semibold text-heading text-sm">{{ req.nombre }}</h4>
                  <span class="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded-full">Pendiente</span>
                </div>
                <p class="text-xs text-dark/70 mt-1">{{ req.userName }} · {{ req.direccion }} · {{ req.region }} · Cap. {{ req.capacidad }}</p>
                <p class="text-xs text-dark/50 mt-0.5">{{ formatDate(req.requestDate) }}</p>
              </div>
              <div class="flex gap-1.5 shrink-0">
                <button
                  :disabled="processing === req.id"
                  class="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-green-200 transition-colors disabled:opacity-50"
                  @click="handleApproveShelter(req)"
                >
                  Aprobar
                </button>
                <button
                  :disabled="processing === req.id"
                  class="bg-red-100 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
                  @click="handleRejectShelter(req)"
                >
                  Rechazar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="otherSolicitudes.length" class="bg-white rounded-xl border border-muted p-5">
        <h3 class="font-bold text-heading mb-3 flex items-center gap-2">
          Otras solicitudes
          <span class="bg-olive/10 text-olive text-xs font-semibold px-2 py-0.5 rounded-full">{{ otherSolicitudes.length }}</span>
        </h3>

        <div class="flex flex-col gap-3">
          <div
            v-for="sol in otherSolicitudes"
            :key="'o-' + sol.id"
            class="border border-muted rounded-lg p-4"
          >
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
                <span class="text-olive font-bold text-base">{{ sol.nombre[0] }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 class="font-semibold text-heading text-sm">{{ sol.nombre }}</h4>
                  <span v-if="sol.tipo" class="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">{{ sol.tipo }}</span>
                  <span class="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded-full">Pendiente</span>
                </div>
                <p class="text-xs text-dark/70 mt-1">{{ sol.solicitante }}{{ sol.direccion ? ' · ' + sol.direccion : '' }}{{ sol.region ? ' · ' + sol.region : '' }}</p>
                <p v-if="sol.descripcion" class="text-xs text-dark/60 mt-1">{{ sol.descripcion }}</p>
                <p class="text-xs text-dark/50 mt-0.5">{{ formatDate(sol.fecha) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
