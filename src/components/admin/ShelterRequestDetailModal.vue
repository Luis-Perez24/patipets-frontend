<script setup>
import { ref, computed } from 'vue'
import { ReviewShelterRequestUseCase } from '@/application/use-cases/shelter/ReviewShelterRequestUseCase'
import { useRepositories } from '@/composables/useRepositories'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
  request: { type: Object, default: null },
  show: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'updated'])

const { shelter: shelterRepo } = useRepositories()
const reviewUseCase = new ReviewShelterRequestUseCase(shelterRepo)

const processing = ref(null)
const error = ref('')
const showConfirm = ref(false)
const confirmType = ref(null)

function handleClose() {
  emit('close')
}

function confirmApprove() {
  confirmType.value = 'approve'
  showConfirm.value = true
}

function confirmReject() {
  confirmType.value = 'reject'
  showConfirm.value = true
}

async function handleConfirm() {
  const req = props.request
  processing.value = req.id
  error.value = ''
  try {
    if (confirmType.value === 'approve') {
      await reviewUseCase.approve(req.id)
    } else {
      await reviewUseCase.reject(req.id)
    }
    processing.value = null
    showConfirm.value = false
    confirmType.value = null
    emit('updated')
    emit('close')
  } catch (e) {
    error.value = e.message || 'Error al procesar solicitud.'
    processing.value = null
    showConfirm.value = false
    confirmType.value = null
  }
}

const statusBadgeClass = computed(() => {
  const s = props.request?.status?.toLowerCase()
  if (s === 'aprobada' || s === 'aprobado') return 'bg-green-100 text-green-800'
  if (s === 'rechazada' || s === 'rechazado') return 'bg-red-100 text-red-800'
  return 'bg-amber-100 text-amber-800'
})

const statusLabel = computed(() => {
  const s = props.request?.status?.toLowerCase()
  if (s === 'aprobada' || s === 'aprobado') return 'Aprobada'
  if (s === 'rechazada' || s === 'rechazado') return 'Rechazada'
  return 'Pendiente'
})

function handleCancel() {
  showConfirm.value = false
  confirmType.value = null
}

const confirmMessage = computed(() => {
  if (confirmType.value === 'approve') {
    return `¿Estás seguro de aprobar a ${props.request?.nombre}?`
  }
  return `¿Estás seguro de rechazar a ${props.request?.nombre}?`
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-CL', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show && request"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shelter-modal-title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="handleClose"
    >
      <div class="bg-white rounded-xl w-full max-w-2xl shadow-xl max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between px-6 pt-6 pb-4">
          <h3 id="shelter-modal-title" class="text-lg font-bold text-heading">Detalle de solicitud</h3>
          <button aria-label="Cerrar" @click="handleClose" class="text-dark/50 hover:text-dark p-1 rounded-lg hover:bg-muted transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 pb-6 space-y-6">
          <div class="flex items-center gap-4 pb-5 border-b border-muted">
            <div class="w-14 h-14 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
              <span class="text-olive font-bold text-xl">{{ request.nombre?.[0] || '?' }}</span>
            </div>
            <div class="min-w-0">
              <p class="font-semibold text-heading text-lg">{{ request.nombre }}</p>
              <p class="text-sm text-dark/60">{{ request.direccion }}, {{ request.region }}</p>
            </div>
            <span :class="statusBadgeClass" class="text-xs font-semibold px-2.5 py-1 rounded-full ml-auto shrink-0">{{ statusLabel }}</span>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Solicitante</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Nombre</span>
                <span class="text-sm font-medium text-heading">{{ request.userName || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Fecha de solicitud</span>
                <span class="text-sm font-medium text-heading">{{ formatDate(request.requestDate) }}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Ubicación</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Dirección</span>
                <span class="text-sm font-medium text-heading">{{ request.direccion || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Comuna</span>
                <span class="text-sm font-medium text-heading">{{ request.comuna || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Región</span>
                <span class="text-sm font-medium text-heading">{{ request.region || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Capacidad</span>
                <span class="text-sm font-medium text-heading">{{ request.capacidad }} animales</span>
              </div>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Contacto</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Email</span>
                <span class="text-sm font-medium text-heading">{{ request.email || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Teléfono</span>
                <span class="text-sm font-medium text-heading">{{ request.numeroContacto || '—' }}</span>
              </div>
            </div>
          </div>

          <div v-if="request.latitud || request.longitud">
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Coordenadas</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Latitud</span>
                <span class="text-sm font-medium text-heading">{{ request.latitud ?? '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Longitud</span>
                <span class="text-sm font-medium text-heading">{{ request.longitud ?? '—' }}</span>
              </div>
            </div>
          </div>

          <div v-if="request.foto" class="flex flex-col gap-2">
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider">Foto</h4>
            <img :src="request.foto" :alt="request.nombre" class="w-full max-w-sm rounded-lg border border-muted object-cover" />
          </div>
        </div>

        <div class="flex flex-col gap-2 px-6 py-4 border-t border-muted bg-muted/20 rounded-b-xl">
          <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
          <div v-if="processing" class="text-xs text-dark/50">Procesando...</div>
          <div v-else class="flex gap-3 justify-end">
            <button
              class="px-4 py-2 rounded-lg text-sm font-medium text-dark bg-white border border-muted hover:bg-muted transition-colors"
              @click="handleClose"
            >
              Cerrar
            </button>
            <button
              class="px-4 py-2 rounded-lg text-sm font-medium text-white bg-olive hover:opacity-90 transition-opacity"
              @click="confirmApprove"
            >
              Aprobar
            </button>
            <button
              class="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
              @click="confirmReject"
            >
              Rechazar
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="showConfirm"
      :title="confirmType === 'approve' ? 'Aprobar refugio' : 'Rechazar refugio'"
      :message="confirmMessage"
      :confirm-text="confirmType === 'approve' ? 'Aprobar' : 'Rechazar'"
      :danger="confirmType === 'reject'"
      :loading="processing !== null"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
  </Teleport>
</template>
