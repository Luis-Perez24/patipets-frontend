<script setup>
import { ref } from 'vue'
import { ReviewShelterRequestUseCase } from '@/application/use-cases/shelter/ReviewShelterRequestUseCase'
import { useRepositories } from '@/composables/useRepositories'

const props = defineProps({
  refugio: { type: Object, default: null },
  show: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'reviewed'])

const { shelter: repo } = useRepositories()
const reviewUseCase = new ReviewShelterRequestUseCase(repo)

const processing = ref(false)
const error = ref('')

function handleClose() {
  if (processing.value) return
  error.value = ''
  emit('close')
}

async function handleApprove() {
  if (!props.refugio?.id || processing.value) return
  if (!confirm(`¿Aprobar el refugio "${props.refugio.name}"? Esta acción promueve al usuario a rol REFUGIO y no se puede deshacer.`)) return
  processing.value = true
  error.value = ''
  try {
    await reviewUseCase.approve(props.refugio.id)
    emit('reviewed', { id: props.refugio.id, status: 'APROBADO' })
    handleClose()
  } catch (e) {
    error.value = e.message || 'Error al aprobar el refugio.'
  } finally {
    processing.value = false
  }
}

async function handleReject() {
  if (!props.refugio?.id || processing.value) return
  if (!confirm(`¿Rechazar el refugio "${props.refugio.name}"? El solicitante será notificado.`)) return
  processing.value = true
  error.value = ''
  try {
    await reviewUseCase.reject(props.refugio.id)
    emit('reviewed', { id: props.refugio.id, status: 'RECHAZADO' })
    handleClose()
  } catch (e) {
    error.value = e.message || 'Error al rechazar el refugio.'
  } finally {
    processing.value = false
  }
}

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
      v-if="show && refugio"
      role="dialog"
      aria-modal="true"
      aria-labelledby="refugio-modal-title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="handleClose"
    >
      <div class="bg-white rounded-xl w-full max-w-2xl shadow-xl max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between px-6 pt-6 pb-4">
          <h3 id="refugio-modal-title" class="text-lg font-bold text-heading">Detalle del refugio</h3>
          <button aria-label="Cerrar" @click="handleClose" class="text-dark/50 hover:text-dark p-1 rounded-lg hover:bg-muted transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 pb-6 space-y-6">
          <div class="flex items-center gap-4 pb-5 border-b border-muted">
            <div class="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center shrink-0 overflow-hidden">
              <img v-if="refugio.photo" :src="refugio.photo" :alt="refugio.name" class="w-full h-full object-cover" />
              <span v-else class="text-amber-600 font-bold text-xl">{{ refugio.name?.[0] || '?' }}</span>
            </div>
            <div class="min-w-0">
              <p class="font-semibold text-heading text-lg">{{ refugio.name }}</p>
              <p class="text-sm text-dark/60">{{ refugio.region }}{{ refugio.comuna ? ' — ' + refugio.comuna : '' }}</p>
            </div>
            <span
              class="text-xs font-semibold px-2.5 py-1 rounded-full ml-auto shrink-0"
              :class="refugio.status === 'APROBADO' ? 'bg-green-100 text-green-800' : refugio.status === 'RECHAZADO' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'"
            >
              {{ refugio.status === 'APROBADO' ? 'Aprobado' : refugio.status === 'RECHAZADO' ? 'Rechazado' : 'Pendiente' }}
            </span>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Información general</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Dirección</span>
                <span class="text-sm font-medium text-heading">{{ refugio.address || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Región</span>
                <span class="text-sm font-medium text-heading">{{ refugio.region || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Comuna</span>
                <span class="text-sm font-medium text-heading">{{ refugio.comuna || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Capacidad</span>
                <span class="text-sm font-medium text-heading">{{ refugio.capacity != null ? refugio.capacity + ' mascotas' : '—' }}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Contacto</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Email</span>
                <span class="text-sm font-medium text-heading">{{ refugio.email || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Teléfono</span>
                <span class="text-sm font-medium text-heading">{{ refugio.phone || '—' }}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Creador</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Nombre</span>
                <span class="text-sm font-medium text-heading">{{ refugio.userName || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">ID de usuario</span>
                <span class="text-sm font-medium text-heading">{{ refugio.userId || '—' }}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Registro</h4>
            <span class="text-sm font-medium text-heading">{{ formatDate(refugio.createdAt) }}</span>
          </div>
        </div>

        <div class="flex justify-between items-center px-6 py-4 border-t border-muted bg-muted/20 rounded-b-xl gap-2">
          <p v-if="error" class="text-xs text-red-600 flex-1">{{ error }}</p>
          <div class="flex gap-2 shrink-0">
            <button
              v-if="refugio.status === 'PENDIENTE'"
              class="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-50"
              :disabled="processing"
              @click="handleReject"
            >
              Rechazar
            </button>
            <button
              v-if="refugio.status === 'PENDIENTE'"
              class="px-4 py-2 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-colors disabled:opacity-50"
              :disabled="processing"
              @click="handleApprove"
            >
              {{ processing ? 'Procesando...' : 'Aprobar' }}
            </button>
            <button
              class="px-4 py-2 rounded-lg text-sm font-medium text-dark bg-white border border-muted hover:bg-muted transition-colors"
              @click="handleClose"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
