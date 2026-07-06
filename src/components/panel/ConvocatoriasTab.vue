<script setup>
import { ref, computed } from 'vue'
import FormularioConvocatoria from '@/components/panel/FormularioConvocatoria.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import { DeleteAlertUseCase } from '@/application/use-cases/alert/DeleteAlertUseCase'
import { useRepositories } from '@/composables/useRepositories'

const props = defineProps({
  opportunities: { type: Array, required: true },
  shelterName: { type: String, default: '' },
  shelterId: { type: String, default: '' },
  shelterLocation: { type: String, default: '' },
})
const emit = defineEmits(['refresh'])

const { alert: repo } = useRepositories()
const deleteUseCase = new DeleteAlertUseCase(repo)

const showForm = ref(false)
const filterStatus = ref('')
const showConfirm = ref(false)
const targetId = ref(null)
const processing = ref(false)
const error = ref('')

const filteredOpportunities = computed(() => {
  if (!filterStatus.value) return props.opportunities
  return props.opportunities.filter(o => o.status === filterStatus.value)
})

function confirmDelete(id) {
  targetId.value = id
  showConfirm.value = true
}

function closeConfirm() {
  showConfirm.value = false
  targetId.value = null
  error.value = ''
}

async function handleDelete() {
  if (!targetId.value) return
  processing.value = true
  error.value = ''
  try {
    await deleteUseCase.execute(targetId.value)
    showConfirm.value = false
    targetId.value = null
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al eliminar la convocatoria.'
  } finally {
    processing.value = false
  }
}

const HELP_ICONS = {
  paseos: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
  limpieza: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
  transporte: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
  atencion: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
  otros: 'M12 6v6m0 0v6m0-6h6m-6 0H6',
}

const HELP_LABELS = {
  paseos: 'Paseos', limpieza: 'Limpieza', transporte: 'Transporte', atencion: 'Atención', otros: 'Otros',
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-heading">Convocatorias ({{ opportunities.length }})</h2>
      <button
        class="bg-olive text-white text-sm font-medium px-4 py-2 rounded-md hover:opacity-90 transition-opacity flex items-center gap-1.5"
        @click="showForm = true"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Crear convocatoria
      </button>
    </div>

    <div class="flex gap-2">
      <button
        v-for="opt in [ { value: '', label: 'Todas' }, { value: 'abierta', label: 'Abiertas' }, { value: 'cerrada', label: 'Cerradas' } ]"
        :key="opt.value"
        :class="[
          'px-3 py-1.5 text-xs font-semibold rounded-md transition-colors',
          filterStatus === opt.value
            ? 'bg-olive text-white'
            : 'bg-muted text-dark/60 hover:text-dark'
        ]"
        @click="filterStatus = opt.value"
      >
        {{ opt.label }}
      </button>
    </div>

    <div v-if="filteredOpportunities.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">No hay convocatorias con el filtro seleccionado.</p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="opp in filteredOpportunities"
        :key="opp.id"
        class="bg-white rounded-xl border border-muted p-4 flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
          <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" :d="HELP_ICONS[opp.helpType] || HELP_ICONS.otros" />
          </svg>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-semibold text-heading truncate">{{ opp.title }}</p>
          <p class="text-xs text-dark/60">
            {{ HELP_LABELS[opp.helpType] || opp.helpType }} · {{ opp.formattedDate }}
          </p>
        </div>

        <span
          :class="opp.status === 'abierta' ? 'bg-green-100 text-green-700' : 'bg-muted text-dark/50'"
          class="text-xs font-medium px-2.5 py-1 rounded-full shrink-0"
        >
          {{ opp.statusLabel }}
        </span>

        <button
          class="shrink-0 bg-red-50 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-100 transition-colors"
          @click="confirmDelete(opp.id)"
        >
          Eliminar
        </button>
      </div>
    </div>

    <FormularioConvocatoria
      :show="showForm"
      :shelter-name="shelterName"
      :shelter-id="shelterId"
      :shelter-location="shelterLocation"
      @close="showForm = false"
      @saved="showForm = false; emit('refresh')"
    />

    <ConfirmModal
      :show="showConfirm"
      title="Eliminar convocatoria"
      message="¿Eliminar esta convocatoria permanentemente? Los voluntarios inscritos también serán removidos."
      confirm-text="Eliminar"
      :danger="true"
      :loading="processing"
      @confirm="handleDelete"
      @cancel="closeConfirm"
    />

    <p v-if="error && !showConfirm" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">{{ error }}</p>
  </div>
</template>
