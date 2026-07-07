<script setup>
import { ref, computed } from 'vue'
import { useRepositories } from '@/composables/useRepositories'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
  solicitud: { type: Object, default: null },
  show: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'updated'])

const { admin: adminRepo } = useRepositories()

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
  const sol = props.solicitud
  processing.value = sol.id
  error.value = ''
  try {
    if (confirmType.value === 'approve') {
      await adminRepo.approveAdoptionSolicitud(sol.id)
    } else {
      await adminRepo.rejectAdoptionSolicitud(sol.id)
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
  const s = props.solicitud?.estado?.toLowerCase()
  if (s === 'aprobada' || s === 'aprobado') return 'bg-green-100 text-green-800'
  if (s === 'rechazada' || s === 'rechazado') return 'bg-red-100 text-red-800'
  return 'bg-amber-100 text-amber-800'
})

const statusLabel = computed(() => {
  const s = props.solicitud?.estado?.toLowerCase()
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
    return `¿Estás seguro de aprobar la solicitud de ${props.solicitud?.nombreCompleto} para adoptar a ${props.solicitud?.animalName}?`
  }
  return `¿Estás seguro de rechazar la solicitud de ${props.solicitud?.nombreCompleto} para adoptar a ${props.solicitud?.animalName}?`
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
      v-if="show && solicitud"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adopcion-modal-title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="handleClose"
    >
      <div class="bg-white rounded-xl w-full max-w-2xl shadow-xl max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between px-6 pt-6 pb-4">
          <h3 id="adopcion-modal-title" class="text-lg font-bold text-heading">Detalle de solicitud de adopción</h3>
          <button aria-label="Cerrar" @click="handleClose" class="text-dark/50 hover:text-dark p-1 rounded-lg hover:bg-muted transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 pb-6 space-y-6">
          <div class="flex items-center gap-4 pb-5 border-b border-muted">
            <div class="w-14 h-14 rounded-full bg-sky-100 flex items-center justify-center shrink-0 overflow-hidden">
              <img v-if="solicitud.animalFoto" :src="solicitud.animalFoto" :alt="solicitud.animalName" class="w-full h-full object-cover" />
              <span v-else class="text-sky-600 font-bold text-xl">{{ solicitud.animalName?.[0] || '?' }}</span>
            </div>
            <div class="min-w-0">
              <p class="font-semibold text-heading text-lg">{{ solicitud.animalName || 'Animal #' + solicitud.animalId }}</p>
              <p class="text-sm text-dark/60">{{ solicitud.refugioName }}</p>
            </div>
            <span :class="statusBadgeClass" class="text-xs font-semibold px-2.5 py-1 rounded-full ml-auto shrink-0">{{ statusLabel }}</span>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Adoptante</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Nombre</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.nombreCompleto || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Email</span>
                <span class="text-sm font-medium text-heading">
                  <a v-if="solicitud.email" :href="`mailto:${solicitud.email}`" class="text-olive hover:underline">{{ solicitud.email }}</a>
                  <span v-else>—</span>
                </span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Contacto</span>
                <span class="text-sm font-medium text-heading">
                  <a v-if="solicitud.numeroContacto" :href="`tel:${solicitud.numeroContacto}`" class="text-olive hover:underline">{{ solicitud.numeroContacto }}</a>
                  <span v-else>—</span>
                </span>
              </div>
              <div class="flex flex-col gap-1 col-span-2">
                <span class="text-xs text-dark/50">Dirección y Ubicación</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.direccion || '—' }}</span>
                <span v-if="solicitud.region || solicitud.comuna" class="text-xs text-dark/60 mt-0.5">{{ [solicitud.comuna, solicitud.region].filter(Boolean).join(', ') }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Fecha de solicitud</span>
                <span class="text-sm font-medium text-heading">{{ formatDate(solicitud.fechaCreacion) }}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Vivienda y estilo de vida</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Tipo de vivienda</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.housingType || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Espacio exterior</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.hasOutdoorSpace || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1 col-span-2">
                <span class="text-xs text-dark/50">Descripción del espacio</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.descripcionEspacio || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Nivel de actividad</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.nivelActividad || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Horas solo</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.horasSolo != null ? solicitud.horasSolo + ' hrs' : '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Cuidado en vacaciones</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.cuidadoVacaciones || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Tiene niños</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.tieneNinos != null ? (solicitud.tieneNinos ? 'Sí' : 'No') : '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Tiene otras mascotas</span>
                <span class="text-sm font-medium text-heading">{{ solicitud.tieneOtrasMascotas != null ? (solicitud.tieneOtrasMascotas ? 'Sí' : 'No') : '—' }}</span>
              </div>
            </div>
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
              v-if="solicitud.estado === 'pendiente'"
              class="px-4 py-2 rounded-lg text-sm font-medium text-white bg-olive hover:opacity-90 transition-opacity"
              @click="confirmApprove"
            >
              Aprobar
            </button>
            <button
              v-if="solicitud.estado === 'pendiente'"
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
      :title="confirmType === 'approve' ? 'Aprobar solicitud de adopción' : 'Rechazar solicitud de adopción'"
      :message="confirmMessage"
      :confirm-text="confirmType === 'approve' ? 'Aprobar' : 'Rechazar'"
      :danger="confirmType === 'reject'"
      :loading="processing !== null"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
  </Teleport>
</template>
