<script setup>
import { ref, computed, onMounted } from 'vue'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import { GetInscripcionesByShelterUseCase } from '@/application/use-cases/volunteer/GetInscripcionesByShelterUseCase'
import { CancelInscripcionUseCase } from '@/application/use-cases/volunteer/CancelInscripcionUseCase'
import { useRepositories } from '@/composables/useRepositories'

const props = defineProps({
  shelterId: { type: String, required: true },
})
const emit = defineEmits(['refresh'])

const { volunteer: repo } = useRepositories()
const listUseCase = new GetInscripcionesByShelterUseCase(repo)
const cancelUseCase = new CancelInscripcionUseCase(repo)

const inscripciones = ref([])
const loading = ref(true)
const error = ref('')
const filter = ref('activa')

const showConfirm = ref(false)
const targetId = ref(null)
const motivo = ref('')
const processing = ref(false)

const HELP_LABELS = {
  paseos: 'Paseos', limpieza: 'Limpieza', transporte: 'Transporte',
  atencion: 'Atención', otros: 'Otros',
}

const STATUS_BADGE = {
  activa: 'bg-green-100 text-green-800',
  cancelada: 'bg-gray-200 text-gray-700',
}

const ITEMS_PER_PAGE = 10
const showAll = ref(false)
const filtered = computed(() =>
  filter.value === 'todas'
    ? inscripciones.value
    : inscripciones.value.filter(i => (i.estado || i.status) === filter.value)
)
const visibleItems = computed(() =>
  showAll.value ? filtered.value : filtered.value.slice(0, ITEMS_PER_PAGE)
)
const counters = computed(() => ({
  activa: inscripciones.value.filter(i => (i.estado || i.status) === 'activa').length,
  cancelada: inscripciones.value.filter(i => (i.estado || i.status) === 'cancelada').length,
  total: inscripciones.value.length,
}))

async function load() {
  loading.value = true
  error.value = ''
  try {
    inscripciones.value = await listUseCase.execute(props.shelterId)
  } catch (e) {
    error.value = e.message || 'Error al cargar inscripciones.'
  } finally {
    loading.value = false
  }
}

function openConfirm(id) {
  targetId.value = id
  motivo.value = ''
  showConfirm.value = true
}

async function handleConfirm() {
  if (!targetId.value) return
  processing.value = true
  error.value = ''
  try {
    await cancelUseCase.execute(targetId.value, motivo.value.trim() || null)
    showConfirm.value = false
    targetId.value = null
    motivo.value = ''
    await load()
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al cancelar la inscripción.'
  } finally {
    processing.value = false
  }
}

function handleCancelModal() {
  showConfirm.value = false
  targetId.value = null
  motivo.value = ''
}

function formatDateTime(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-CL', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h2 class="text-xl font-bold text-heading">Inscripciones a convocatorias</h2>
        <p class="text-sm text-dark/50 mt-0.5">Voluntarios inscritos en las alertas de tu refugio</p>
      </div>
      <button
        class="text-sm text-olive font-medium hover:underline"
        @click="load"
      >
        Actualizar
      </button>
    </div>

    <div class="flex gap-2 border-b border-muted/30 -mx-1 px-1 overflow-x-auto">
      <button
        v-for="tab in [
          { key: 'activa', label: 'Activas', count: counters.activa },
          { key: 'cancelada', label: 'Canceladas', count: counters.cancelada },
          { key: 'todas', label: 'Todas', count: counters.total },
        ]"
        :key="tab.key"
        class="px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap"
        :class="filter === tab.key
          ? 'text-olive border-olive'
          : 'text-dark/60 border-transparent hover:text-dark/80'"
        @click="filter = tab.key; showAll = false"
      >
        {{ tab.label }} <span class="text-xs text-dark/40">({{ tab.count }})</span>
      </button>
    </div>

    <p v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">{{ error }}</p>

    <div v-if="loading" class="flex items-center justify-center py-12">
      <AppSpinner size="lg" />
    </div>

    <div v-else-if="filtered.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">
        <template v-if="filter === 'activa'">No hay inscripciones activas.</template>
        <template v-else-if="filter === 'cancelada'">No has cancelado ninguna inscripción.</template>
        <template v-else>No hay inscripciones registradas.</template>
      </p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="ins in visibleItems"
        :key="ins.id"
        class="bg-white rounded-xl border border-muted p-4"
      >
        <div class="flex items-start gap-4">
          <div class="w-10 h-10 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
            <span class="text-olive font-bold text-sm">{{ (ins.userName || '?')[0] }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <p class="font-semibold text-heading">{{ ins.userName || 'Voluntario' }}</p>
              <span
                :class="STATUS_BADGE[(ins.estado || ins.status)] || 'bg-gray-100 text-gray-700'"
                class="text-xs font-semibold px-2 py-0.5 rounded-full"
              >
                {{ ins.statusLabel }}
              </span>
            </div>
            <p class="text-xs text-dark/50 mt-0.5">
              {{ ins.opportunityTitle || 'Convocatoria' }} ·
              {{ HELP_LABELS[ins.helpType] || ins.helpType }} ·
              {{ ins.formattedDate }}
            </p>
            <p v-if="ins.availability" class="text-sm text-dark/80 mt-1.5">
              <span class="font-medium text-xs text-dark/50">Disponibilidad:</span> {{ ins.availability }}
            </p>
            <p v-if="ins.message" class="text-sm text-dark/70 mt-1.5 italic">
              "{{ ins.message }}"
            </p>
            <p v-if="(ins.estado || ins.status) === 'cancelada' && ins.motivoCancelacion" class="text-xs text-dark/50 mt-1.5">
              <span class="font-medium">Motivo cancelación:</span> {{ ins.motivoCancelacion }}
              <span v-if="ins.fechaCancelacion" class="text-dark/40"> · {{ formatDateTime(ins.fechaCancelacion) }}</span>
            </p>
          </div>
          <button
            v-if="(ins.estado || ins.status) === 'activa'"
            class="shrink-0 bg-red-50 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-100 transition-colors"
            @click="openConfirm(ins.id)"
          >
            Cancelar inscripción
          </button>
        </div>
      </div>

      <div
        v-if="filtered.length > ITEMS_PER_PAGE"
        class="text-center mt-2"
      >
        <button
          v-if="!showAll"
          class="text-sm font-semibold text-olive hover:opacity-80 transition-opacity"
          @click="showAll = true"
        >
          Ver más ({{ filtered.length - ITEMS_PER_PAGE }} restantes)
        </button>
        <button
          v-else
          class="text-sm font-semibold text-dark/50 hover:text-dark/70 transition-colors"
          @click="showAll = false"
        >
          Mostrar menos
        </button>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showConfirm"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        @click.self="handleCancelModal"
      >
        <div class="bg-white rounded-xl w-full max-w-md shadow-xl p-6 flex flex-col gap-4">
          <h3 class="text-lg font-bold text-heading">Cancelar inscripción</h3>
          <p class="text-sm text-dark/70">
            Vas a cancelar la inscripción del voluntario a esta convocatoria. Se le notificará por correo.
          </p>
          <div>
            <label class="text-xs font-semibold text-dark">Motivo (opcional)</label>
            <textarea
              v-model="motivo"
              rows="3"
              maxlength="500"
              placeholder="Ej: Ya no necesitamos apoyo para esta actividad."
              class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none"
            />
          </div>
          <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
          <div class="flex gap-3 justify-end">
            <button
              type="button"
              :disabled="processing"
              class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover disabled:opacity-50"
              @click="handleCancelModal"
            >
              Volver
            </button>
            <button
              type="button"
              :disabled="processing"
              class="px-4 py-2 rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 flex items-center gap-2"
              @click="handleConfirm"
            >
              <AppSpinner v-if="processing" size="sm" />
              {{ processing ? 'Cancelando…' : 'Cancelar inscripción' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
