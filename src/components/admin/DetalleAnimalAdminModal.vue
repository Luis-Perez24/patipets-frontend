<script setup>
import { ref, computed } from 'vue'
import { useRepositories } from '@/composables/useRepositories'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
  animal: { type: Object, default: null },
  show: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'updated'])

const { admin: adminRepo } = useRepositories()

const processing = ref(false)
const error = ref('')
const showConfirm = ref(false)
const newStatus = ref('')

function handleClose() {
  emit('close')
}

function openStatusChange(estado) {
  newStatus.value = estado
  showConfirm.value = true
}

async function handleConfirm() {
  if (!props.animal) return
  processing.value = true
  error.value = ''
  try {
    await adminRepo.updateAnimalStatus(props.animal.id, newStatus.value)
    processing.value = false
    showConfirm.value = false
    emit('updated')
    emit('close')
  } catch (e) {
    error.value = e.message || 'Error al actualizar estado.'
    processing.value = false
    showConfirm.value = false
  }
}

function handleCancel() {
  showConfirm.value = false
  newStatus.value = ''
}

const statusBadgeClass = computed(() => {
  const s = props.animal?.status?.toLowerCase()
  if (s === 'disponible') return 'bg-green-100 text-green-800'
  if (s === 'en proceso') return 'bg-amber-100 text-amber-800'
  if (s === 'adoptado') return 'bg-blue-100 text-blue-800'
  return 'bg-gray-100 text-gray-800'
})

const confirmMessage = computed(() => {
  if (!props.animal) return ''
  const label = newStatus.value === 'DISPONIBLE' ? 'Disponible'
    : newStatus.value === 'ADOPTADO' ? 'Adoptado' : 'En proceso'
  return `¿Estás seguro de cambiar el estado de ${props.animal.name} a "${label}"?`
})

const canChangeStatus = computed(() => {
  const s = props.animal?.status?.toLowerCase()
  return s === 'disponible' || s === 'en proceso'
})

const statusOptions = computed(() => {
  const s = props.animal?.status?.toLowerCase()
  if (s === 'disponible') return [{ value: 'EN_PROCESO', label: 'En proceso' }, { value: 'ADOPTADO', label: 'Adoptado' }]
  if (s === 'en proceso') return [{ value: 'DISPONIBLE', label: 'Disponible' }, { value: 'ADOPTADO', label: 'Adoptado' }]
  return []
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
      v-if="show && animal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="animal-modal-title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="handleClose"
    >
      <div class="bg-white rounded-xl w-full max-w-2xl shadow-xl max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between px-6 pt-6 pb-4">
          <h3 id="animal-modal-title" class="text-lg font-bold text-heading">Detalle del animal</h3>
          <button aria-label="Cerrar" @click="handleClose" class="text-dark/50 hover:text-dark p-1 rounded-lg hover:bg-muted transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 pb-6 space-y-6">
          <div class="flex items-center gap-4 pb-5 border-b border-muted">
            <div class="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 overflow-hidden">
              <img v-if="animal.photos?.[0]" :src="animal.photos[0]" :alt="animal.name" class="w-full h-full object-cover" />
              <span v-else class="text-emerald-600 font-bold text-xl">{{ animal.name?.[0] || '?' }}</span>
            </div>
            <div class="min-w-0">
              <p class="font-semibold text-heading text-lg">{{ animal.name }}</p>
              <p class="text-sm text-dark/60">{{ animal.species }}{{ animal.breed ? ' — ' + animal.breed : '' }}</p>
            </div>
            <span :class="statusBadgeClass" class="text-xs font-semibold px-2.5 py-1 rounded-full ml-auto shrink-0">{{ animal.status }}</span>
          </div>

          <div v-if="animal.photos?.length" class="flex gap-2 overflow-x-auto pb-2">
            <img
              v-for="(foto, i) in animal.photos"
              :key="i"
              :src="foto"
              :alt="animal.name + ' foto ' + (i + 1)"
              class="w-24 h-24 rounded-lg border border-muted object-cover shrink-0"
            />
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Información general</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Especie</span>
                <span class="text-sm font-medium text-heading">{{ animal.species || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Raza</span>
                <span class="text-sm font-medium text-heading">{{ animal.breed || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Edad</span>
                <span class="text-sm font-medium text-heading">{{ animal.age != null ? animal.age + ' años' : '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Tamaño</span>
                <span class="text-sm font-medium text-heading">{{ animal.size || '—' }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Salud</span>
                <span class="text-sm font-medium text-heading">{{ Array.isArray(animal.health) ? animal.health.join(', ') : (animal.health || '—') }}</span>
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-dark/50">Personalidad</span>
                <span class="text-sm font-medium text-heading">{{ Array.isArray(animal.personality) ? animal.personality.join(', ') : (animal.personality || '—') }}</span>
              </div>
            </div>
          </div>

          <div v-if="animal.story">
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Historia</h4>
            <p class="text-sm text-dark/70">{{ animal.story }}</p>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Refugio</h4>
            <div class="flex flex-col gap-1">
              <span class="text-sm font-medium text-heading">{{ animal.shelterName || '—' }}</span>
              <span v-if="animal.shelterId" class="text-xs text-dark/50">ID: {{ animal.shelterId }}</span>
            </div>
          </div>

          <div>
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Registro</h4>
            <span class="text-sm font-medium text-heading">{{ formatDate(animal.createdAt) }}</span>
          </div>

          <div v-if="canChangeStatus">
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Cambiar estado</h4>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="opt in statusOptions"
                :key="opt.value"
                class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="opt.value === 'ADOPTADO'
                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  : 'bg-olive/10 text-olive hover:bg-olive/20'"
                @click="openStatusChange(opt.value)"
              >
                Marcar como {{ opt.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-2 px-6 py-4 border-t border-muted bg-muted/20 rounded-b-xl">
          <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
          <div class="flex gap-3 justify-end">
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

    <ConfirmModal
      :show="showConfirm"
      title="Cambiar estado del animal"
      :message="confirmMessage"
      :confirm-text="'Cambiar estado'"
      :loading="processing"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    />
  </Teleport>
</template>
