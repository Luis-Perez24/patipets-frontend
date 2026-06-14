<script setup>
import { ref, onMounted } from 'vue'
import { ShelterRepository } from '@/infrastructure/repositories/ShelterRepository'
import { GetPendingShelterRequestsUseCase } from '@/application/use-cases/shelter/GetPendingShelterRequestsUseCase'
import { ReviewShelterRequestUseCase } from '@/application/use-cases/shelter/ReviewShelterRequestUseCase'

const repo = new ShelterRepository()
const getUseCase = new GetPendingShelterRequestsUseCase(repo)
const reviewUseCase = new ReviewShelterRequestUseCase(repo)

const requests = ref([])
const loading = ref(true)
const processing = ref(null)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    requests.value = await getUseCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar solicitudes.'
  } finally {
    loading.value = false
  }
}

async function handleApprove(req) {
  processing.value = req.id
  error.value = ''
  try {
    await reviewUseCase.approve(req.id)
    requests.value = requests.value.filter(r => r.id !== req.id)
  } catch (e) {
    error.value = e.message || 'Error al aprobar solicitud.'
  } finally {
    processing.value = null
  }
}

async function handleReject(req) {
  processing.value = req.id
  error.value = ''
  try {
    await reviewUseCase.reject(req.id)
    requests.value = requests.value.filter(r => r.id !== req.id)
  } catch (e) {
    error.value = e.message || 'Error al rechazar solicitud.'
  } finally {
    processing.value = null
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es-CL', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-heading">Solicitudes pendientes ({{ requests.length }})</h2>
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

    <div v-else-if="requests.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">No hay solicitudes pendientes.</p>
    </div>

    <div v-else class="flex flex-col gap-4">
      <div
        v-for="req in requests"
        :key="req.id"
        class="bg-white rounded-xl border border-muted p-5"
      >
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
            <span class="text-olive font-bold text-lg">{{ req.nombre[0] }}</span>
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3 flex-wrap">
              <h3 class="font-bold text-heading">{{ req.nombre }}</h3>
              <span class="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                Pendiente
              </span>
            </div>

            <p class="text-sm text-dark/70 mt-1">{{ req.descripcion }}</p>

            <div class="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-xs text-dark/60">
              <span>Solicitante: <strong>{{ req.userName }}</strong></span>
              <span>Dirección: <strong>{{ req.direccion }}</strong></span>
              <span>Región: <strong>{{ req.region }}</strong></span>
              <span>Capacidad: <strong>{{ req.capacidad }} animales</strong></span>
              <span>Fecha: <strong>{{ formatDate(req.requestDate) }}</strong></span>
            </div>
          </div>

          <div class="flex gap-2 shrink-0">
            <button
              :disabled="processing === req.id"
              class="bg-green-100 text-green-700 text-sm font-semibold px-4 py-2 rounded-md hover:bg-green-200 transition-colors disabled:opacity-50"
              @click="handleApprove(req)"
            >
              <span v-if="processing === req.id" class="inline-block w-4 h-4 border-2 border-green-700/30 border-t-green-700 rounded-full animate-spin mr-1.5 align-middle" />
              Aprobar
            </button>
            <button
              :disabled="processing === req.id"
              class="bg-red-100 text-red-700 text-sm font-semibold px-4 py-2 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
              @click="handleReject(req)"
            >
              Rechazar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
