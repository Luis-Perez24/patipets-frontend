<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import { GetInscripcionesByShelterUseCase } from '@/application/use-cases/volunteer/GetInscripcionesByShelterUseCase'
import { CancelInscripcionUseCase } from '@/application/use-cases/volunteer/CancelInscripcionUseCase'
import { AcceptInscripcionUseCase } from '@/application/use-cases/volunteer/AcceptInscripcionUseCase'
import { RejectInscripcionUseCase } from '@/application/use-cases/volunteer/RejectInscripcionUseCase'
import { useRepositories } from '@/composables/useRepositories'

const props = defineProps({
  shelterId: { type: String, required: true },
})
const emit = defineEmits(['refresh'])

const route = useRoute()
const router = useRouter()
const { volunteer: repo } = useRepositories()
const listUseCase = new GetInscripcionesByShelterUseCase(repo)
const cancelUseCase = new CancelInscripcionUseCase(repo)
const acceptUseCase = new AcceptInscripcionUseCase(repo)
const rejectUseCase = new RejectInscripcionUseCase(repo)

const inscripciones = ref([])
const loading = ref(true)
const error = ref('')
const filter = ref('activa')
const filterConvocatoria = ref(null)
const search = ref('')

const modalState = ref({ open: false, action: null, id: null })
const motivo = ref('')
const processing = ref(false)

const HELP_LABELS = {
  paseos: 'Paseos', limpieza: 'Limpieza', transporte: 'Transporte',
  atencion: 'Atención', otros: 'Otros',
}

const STATUS_BADGE = {
  activa: 'bg-green-100 text-green-800',
  aceptada: 'bg-blue-100 text-blue-800',
  rechazada: 'bg-amber-100 text-amber-800',
  cancelada: 'bg-gray-200 text-gray-700',
}

const STATUS_LABEL = {
  activa: 'Activa',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
}

const ITEMS_PER_PAGE = 10
const showAll = ref(false)

const filtered = computed(() => {
  let result = inscripciones.value
  if (filter.value !== 'todas') {
    result = result.filter(i => i.estado === filter.value)
  }
  if (filterConvocatoria.value) {
    result = result.filter(i => String(i.opportunityId) === String(filterConvocatoria.value))
  }
  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase()
    result = result.filter(i =>
      (i.userName || '').toLowerCase().includes(q) ||
      (i.opportunityTitle || '').toLowerCase().includes(q)
    )
  }
  return result
})

const visibleItems = computed(() =>
  showAll.value ? filtered.value : filtered.value.slice(0, ITEMS_PER_PAGE)
)

const counters = computed(() => ({
  activa: inscripciones.value.filter(i => i.estado === 'activa').length,
  aceptada: inscripciones.value.filter(i => i.estado === 'aceptada').length,
  rechazada: inscripciones.value.filter(i => i.estado === 'rechazada').length,
  cancelada: inscripciones.value.filter(i => i.estado === 'cancelada').length,
  total: inscripciones.value.length,
}))

const groupedByConvocatoria = computed(() => {
  const map = new Map()
  for (const ins of inscripciones.value) {
    const key = String(ins.opportunityId || 'sin')
    if (!map.has(key)) {
      map.set(key, { id: ins.opportunityId, title: ins.opportunityTitle || 'Convocatoria', count: 0 })
    }
    map.get(key).count++
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count)
})

const activeConvocatoriaTitle = computed(() => {
  if (!filterConvocatoria.value) return null
  return groupedByConvocatoria.value.find(c => String(c.id) === String(filterConvocatoria.value))?.title || null
})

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

function openModal(action, id) {
  modalState.value = { open: true, action, id }
  motivo.value = ''
  error.value = ''
}

function closeModal() {
  modalState.value = { open: false, action: null, id: null }
  motivo.value = ''
  error.value = ''
}

async function handleModalConfirm() {
  if (!modalState.value.id) return
  processing.value = true
  error.value = ''
  try {
    const { action, id } = modalState.value
    if (action === 'cancel') {
      await cancelUseCase.execute(id, motivo.value.trim() || null)
    } else if (action === 'accept') {
      await acceptUseCase.execute(id)
    } else if (action === 'reject') {
      await rejectUseCase.execute(id, motivo.value.trim() || null)
    }
    closeModal()
    await load()
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al procesar la acción.'
  } finally {
    processing.value = false
  }
}

function setConvocatoriaFilter(id) {
  filterConvocatoria.value = filterConvocatoria.value === String(id) ? null : String(id)
  showAll.value = false
}

function clearConvocatoriaFilter() {
  filterConvocatoria.value = null
  showAll.value = false
}

function formatDateTime(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-CL', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

function exportCsv() {
  const headers = ['Voluntario', 'Convocatoria', 'Tipo de ayuda', 'Disponibilidad', 'Mensaje', 'Estado', 'Fecha']
  const rows = filtered.value.map(ins => [
    ins.userName || '',
    ins.opportunityTitle || '',
    HELP_LABELS[ins.helpType] || ins.helpType || '',
    ins.availability || '',
    (ins.message || '').replace(/"/g, '""'),
    STATUS_LABEL[ins.estado] || ins.estado,
    ins.formattedDate,
  ])
  const csv = [headers, ...rows]
    .map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `inscripciones-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

watch(() => route.query.convocatoria, (v) => {
  filterConvocatoria.value = v ? String(v) : null
  showAll.value = false
}, { immediate: true })

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h2 class="text-xl font-bold text-heading">Inscripciones a convocatorias</h2>
        <p class="text-sm text-dark/50 mt-0.5">Voluntarios inscritos en las convocatorias de tu refugio</p>
      </div>
      <div class="flex gap-2">
        <button
          class="text-sm text-olive font-medium hover:underline"
          @click="load"
        >
          Actualizar
        </button>
        <button
          v-if="filtered.length > 0"
          class="text-sm text-olive font-medium hover:underline flex items-center gap-1"
          @click="exportCsv"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          Exportar CSV
        </button>
      </div>
    </div>

    <div v-if="filterConvocatoria" class="bg-olive/10 border border-olive/20 rounded-lg px-4 py-2.5 flex items-center gap-2 text-sm">
      <span class="text-dark/70">Filtrando por convocatoria:</span>
      <span class="font-semibold text-heading">{{ activeConvocatoriaTitle }}</span>
      <button
        class="ml-auto text-xs text-olive font-medium hover:underline"
        @click="clearConvocatoriaFilter"
      >
        Limpiar filtro
      </button>
    </div>

    <div class="flex flex-col sm:flex-row gap-3 flex-wrap">
      <div class="relative flex-1 min-w-[200px]">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
          v-model="search"
          type="search"
          placeholder="Buscar por nombre o convocatoria…"
          class="w-full rounded-md border border-muted bg-white pl-9 pr-4 py-2 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
        />
      </div>
      <div class="flex gap-2 flex-wrap">
        <button
          v-for="tab in [
            { key: 'activa', label: 'Activas', count: counters.activa },
            { key: 'aceptada', label: 'Aceptadas', count: counters.aceptada },
            { key: 'rechazada', label: 'Rechazadas', count: counters.rechazada },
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
    </div>

    <details v-if="groupedByConvocatoria.length > 1" class="bg-muted/30 rounded-lg p-3 text-sm">
      <summary class="cursor-pointer text-olive font-semibold select-none">
        Ver por convocatoria ({{ groupedByConvocatoria.length }})
      </summary>
      <div class="mt-3 flex flex-wrap gap-2">
        <button
          v-for="c in groupedByConvocatoria"
          :key="c.id"
          :class="['px-3 py-1.5 rounded-md text-xs font-semibold transition-colors', filterConvocatoria === String(c.id) ? 'bg-olive text-white' : 'bg-white border border-muted text-dark/70 hover:bg-muted']"
          @click="setConvocatoriaFilter(c.id)"
        >
          {{ c.title }} <span class="opacity-70">({{ c.count }})</span>
        </button>
      </div>
    </details>

    <p v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">{{ error }}</p>

    <div v-if="loading" class="flex items-center justify-center py-12">
      <AppSpinner size="lg" />
    </div>

    <div v-else-if="filtered.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">
        <template v-if="filter === 'activa'">No hay inscripciones activas.</template>
        <template v-else-if="filter === 'aceptada'">No hay inscripciones aceptadas.</template>
        <template v-else-if="filter === 'rechazada'">No hay inscripciones rechazadas.</template>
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
                :class="STATUS_BADGE[ins.estado] || 'bg-gray-100 text-gray-700'"
                class="text-xs font-semibold px-2 py-0.5 rounded-full"
              >
                {{ STATUS_LABEL[ins.estado] || ins.estado }}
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
            <p v-if="(ins.estado === 'cancelada' || ins.estado === 'rechazada') && ins.motivoCancelacion" class="text-xs text-dark/50 mt-1.5">
              <span class="font-medium">Motivo:</span> {{ ins.motivoCancelacion }}
              <span v-if="ins.fechaCancelacion" class="text-dark/40"> · {{ formatDateTime(ins.fechaCancelacion) }}</span>
            </p>
          </div>
          <div v-if="ins.estado === 'activa'" class="flex flex-col gap-1.5 shrink-0">
            <button
              class="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-green-200 transition-colors"
              @click="openModal('accept', ins.id)"
            >
              Aceptar
            </button>
            <button
              class="bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-amber-200 transition-colors"
              @click="openModal('reject', ins.id)"
            >
              Rechazar
            </button>
            <button
              class="bg-red-50 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-100 transition-colors"
              @click="openModal('cancel', ins.id)"
            >
              Cancelar
            </button>
          </div>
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

    <ConfirmModal
      :show="modalState.open"
      :title="modalState.action === 'cancel' ? 'Cancelar inscripción' : modalState.action === 'accept' ? 'Aceptar inscripción' : 'Rechazar inscripción'"
      :message="modalState.action === 'accept' ? 'Confirmas que aceptas la inscripción de este voluntario. Se le notificará por correo.' : 'Vas a procesar esta inscripción. El voluntario será notificado.'"
      :confirm-text="modalState.action === 'cancel' ? 'Cancelar inscripción' : modalState.action === 'accept' ? 'Aceptar' : 'Rechazar'"
      :danger="modalState.action !== 'accept'"
      :loading="processing"
      :error="error"
      @confirm="handleModalConfirm"
      @cancel="closeModal"
    >
      <div v-if="modalState.action !== 'accept'">
        <label class="text-xs font-semibold text-dark">Motivo (opcional)</label>
        <textarea
          v-model="motivo"
          rows="3"
          maxlength="500"
          class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none"
        />
      </div>
    </ConfirmModal>
  </div>
</template>
