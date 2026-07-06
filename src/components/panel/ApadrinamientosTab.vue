<script setup>
import { ref, computed, onMounted } from 'vue'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import { GetApadrinamientosByShelterUseCase } from '@/application/use-cases/sponsorship/GetApadrinamientosByShelterUseCase'
import { CancelApadrinamientoByRefugioUseCase } from '@/application/use-cases/sponsorship/CancelApadrinamientoByRefugioUseCase'
import { useRepositories } from '@/composables/useRepositories'

const props = defineProps({
  shelterId: { type: String, required: true },
})
const emit = defineEmits(['refresh'])

const { sponsorship: repo } = useRepositories()
const listUseCase = new GetApadrinamientosByShelterUseCase(repo)
const cancelUseCase = new CancelApadrinamientoByRefugioUseCase(repo)

const apadrinamientos = ref([])
const loading = ref(true)
const error = ref('')
const filter = ref('activo')

const showConfirm = ref(false)
const targetId = ref(null)
const motivo = ref('')
const processing = ref(false)

const SUPPORT_LABELS = {
  visitas: 'Visitas', insumos: 'Insumos', paseos: 'Paseos',
  atencion: 'Atención', otro: 'Otro',
}

const STATUS_BADGE = {
  activo: 'bg-green-100 text-green-800',
  cancelado: 'bg-gray-200 text-gray-700',
}

const ITEMS_PER_PAGE = 10
const showAll = ref(false)
const filtered = computed(() =>
  filter.value === 'todos'
    ? apadrinamientos.value
    : apadrinamientos.value.filter(a => a.status === filter.value)
)
const visibleItems = computed(() =>
  showAll.value ? filtered.value : filtered.value.slice(0, ITEMS_PER_PAGE)
)
const counters = computed(() => ({
  activo: apadrinamientos.value.filter(a => a.status === 'activo').length,
  cancelado: apadrinamientos.value.filter(a => a.status === 'cancelado').length,
  total: apadrinamientos.value.length,
}))

async function load() {
  loading.value = true
  error.value = ''
  try {
    apadrinamientos.value = await listUseCase.execute(props.shelterId)
  } catch (e) {
    error.value = e.message || 'Error al cargar apadrinamientos.'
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
    error.value = e.message || 'Error al cancelar el apadrinamiento.'
  } finally {
    processing.value = false
  }
}

function handleCancelModal() {
  showConfirm.value = false
  targetId.value = null
  motivo.value = ''
}

function exportCsv() {
  const headers = ['Padrino', 'Email', 'Animal', 'Tipo de apoyo', 'Compromiso', 'Estado', 'Fecha']
  const rows = filtered.value.map(ap => [
    ap.userName || '',
    ap.userEmail || '',
    ap.animalName || '',
    SUPPORT_LABELS[ap.supportType] || ap.supportType || '',
    (ap.commitment || '').replace(/"/g, '""'),
    ap.statusLabel,
    ap.formattedDate,
  ])
  const csv = [headers, ...rows]
    .map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `apadrinamientos-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h2 class="text-xl font-bold text-heading">Apadrinamientos</h2>
        <p class="text-sm text-dark/50 mt-0.5">Personas que apadrinan a tus animales</p>
      </div>
      <div class="flex gap-3">
        <button
          class="text-sm text-olive font-medium hover:underline"
          @click="load"
        >
          Actualizar
        </button>
        <button
          v-if="filtered.length > 0"
          class="text-sm text-olive font-medium hover:underline"
          @click="exportCsv"
        >
          Exportar CSV
        </button>
      </div>
    </div>

    <div class="flex gap-2 border-b border-muted/30 -mx-1 px-1 overflow-x-auto">
      <button
        v-for="tab in [
          { key: 'activo', label: 'Activos', count: counters.activo },
          { key: 'cancelado', label: 'Cancelados', count: counters.cancelado },
          { key: 'todos', label: 'Todos', count: counters.total },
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
        <template v-if="filter === 'activo'">Aún no tienes apadrinamientos activos.</template>
        <template v-else-if="filter === 'cancelado'">No hay apadrinamientos cancelados.</template>
        <template v-else>No hay apadrinamientos registrados.</template>
      </p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="ap in visibleItems"
        :key="ap.id"
        class="bg-white rounded-xl border border-muted p-4"
      >
        <div class="flex items-start gap-4">
          <div class="w-10 h-10 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
            <span class="text-olive font-bold text-sm">{{ (ap.userName || '?')[0] }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <p class="font-semibold text-heading">{{ ap.userName || 'Padrino' }}</p>
              <span
                :class="STATUS_BADGE[ap.status] || 'bg-gray-100 text-gray-700'"
                class="text-xs font-semibold px-2 py-0.5 rounded-full"
              >
                {{ ap.statusLabel }}
              </span>
            </div>
            <p class="text-xs text-dark/50 mt-0.5">
              <span v-if="ap.userEmail" class="text-dark/60">{{ ap.userEmail }} ·</span>
              Apadrina a <span class="font-medium text-dark/80">{{ ap.animalName || 'un animal' }}</span> ·
              {{ SUPPORT_LABELS[ap.supportType] || ap.supportType }} ·
              {{ ap.formattedDate }}
            </p>
            <p v-if="ap.commitment" class="text-sm text-dark/70 mt-1.5 italic">
              "{{ ap.commitment }}"
            </p>
          </div>
          <button
            v-if="ap.status === 'activo'"
            class="shrink-0 bg-red-50 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-100 transition-colors"
            @click="openConfirm(ap.id)"
          >
            Cancelar apadrinamiento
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
          <h3 class="text-lg font-bold text-heading">Cancelar apadrinamiento</h3>
          <p class="text-sm text-dark/70">
            Vas a cancelar este apadrinamiento. La persona será notificada por correo.
          </p>
          <div>
            <label class="text-xs font-semibold text-dark">Motivo (opcional)</label>
            <textarea
              v-model="motivo"
              rows="3"
              maxlength="500"
              placeholder="Ej: El animal fue adoptado y ya no requiere apadrinamiento."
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
              {{ processing ? 'Cancelando…' : 'Cancelar apadrinamiento' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
