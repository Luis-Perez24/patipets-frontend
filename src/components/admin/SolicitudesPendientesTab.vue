<script setup>
import { ref, onMounted } from 'vue'
import { GetPendingShelterRequestsUseCase } from '@/application/use-cases/shelter/GetPendingShelterRequestsUseCase'
import { ReviewShelterRequestUseCase } from '@/application/use-cases/shelter/ReviewShelterRequestUseCase'
import { useRepositories } from '@/composables/useRepositories'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const { shelter: shelterRepo } = useRepositories()
const getShelterUseCase = new GetPendingShelterRequestsUseCase(shelterRepo)
const reviewUseCase = new ReviewShelterRequestUseCase(shelterRepo)

const shelterRequests = ref([])
const loading = ref(true)
const processing = ref(null)
const error = ref('')

const confirmAction = ref(null)
const showConfirm = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  try {
    shelterRequests.value = await getShelterUseCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar solicitudes.'
  } finally {
    loading.value = false
  }
}

function confirmApprove(req) {
  confirmAction.value = { type: 'approve', req }
  showConfirm.value = true
}

function confirmReject(req) {
  confirmAction.value = { type: 'reject', req }
  showConfirm.value = true
}

async function handleConfirm() {
  if (!confirmAction.value) return
  const { type, req } = confirmAction.value
  processing.value = req.id
  error.value = ''
  try {
    if (type === 'approve') {
      await reviewUseCase.approve(req.id)
    } else {
      await reviewUseCase.reject(req.id)
    }
    shelterRequests.value = shelterRequests.value.filter(r => r.id !== req.id)
  } catch (e) {
    error.value = e.message || `Error al ${type === 'approve' ? 'aprobar' : 'rechazar'} solicitud.`
  } finally {
    processing.value = null
    showConfirm.value = false
    confirmAction.value = null
  }
}

function handleCancel() {
  showConfirm.value = false
  confirmAction.value = null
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
        <h2 class="text-xl font-bold text-heading">Solicitudes de refugio</h2>
        <p class="text-sm text-dark/50 mt-0.5">Revisa y gestiona las solicitudes de nuevos refugios</p>
      </div>
      <button
        class="text-sm text-olive font-medium hover:underline"
        @click="load"
      >
        Actualizar
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <AppSpinner size="lg" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ error }}
    </div>

    <div v-else-if="shelterRequests.length === 0" class="bg-white rounded-xl border border-muted p-10 text-center">
      <svg class="w-12 h-12 mx-auto text-dark/20 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      <p class="text-dark/60 font-medium">No hay solicitudes pendientes</p>
      <p class="text-dark/40 text-sm">Todas las solicitudes han sido revisadas</p>
    </div>

    <template v-else>
      <div class="flex flex-col gap-3">
        <div
          v-for="req in shelterRequests"
          :key="'s-' + req.id"
          class="bg-white rounded-xl border border-muted p-5 hover:shadow-sm transition-shadow"
        >
          <div class="flex items-start gap-4">
            <div class="w-11 h-11 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
              <span class="text-olive font-bold text-base">{{ req.nombre[0] }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h4 class="font-semibold text-heading">{{ req.nombre }}</h4>
                <span class="bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded-full">Pendiente</span>
              </div>
              <div class="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-dark/60">
                <span>{{ req.userName }}</span>
                <span>{{ req.direccion }}</span>
                <span>{{ req.region }}</span>
                <span>Cap. {{ req.capacidad }}</span>
              </div>
              <p class="text-xs text-dark/40 mt-1">{{ formatDate(req.requestDate) }}</p>
            </div>
            <div class="flex gap-2 shrink-0">
              <button
                :disabled="processing === req.id"
                class="bg-green-100 text-green-700 text-xs font-semibold px-4 py-1.5 rounded-md hover:bg-green-200 transition-colors disabled:opacity-50"
                @click="confirmApprove(req)"
              >
                Aprobar
              </button>
              <button
                :disabled="processing === req.id"
                class="bg-red-100 text-red-700 text-xs font-semibold px-4 py-1.5 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
                @click="confirmReject(req)"
              >
                Rechazar
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <ConfirmModal
      :show="showConfirm"
      :title="confirmAction?.type === 'approve' ? 'Aprobar refugio' : 'Rechazar refugio'"
      :message="confirmAction?.type === 'approve'
        ? `¿Estás seguro de aprobar a ${confirmAction?.req?.nombre}?`
        : `¿Estás seguro de rechazar a ${confirmAction?.req?.nombre}?`"
      :confirm-text="confirmAction?.type === 'approve' ? 'Aprobar' : 'Rechazar'"
      :danger="confirmAction?.type === 'reject'"
      :loading="processing !== null"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
  </div>
</template>
