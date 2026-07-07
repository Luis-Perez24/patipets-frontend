<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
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
  if (v) {
    filter.value = 'todas'
  }
  showAll.value = false
}, { immediate: true })

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="bg-white rounded-3xl border border-black/5 shadow-sm p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 class="text-2xl font-extrabold text-heading">Inscripciones a convocatorias</h2>
          <p class="text-sm text-dark/50 mt-1 font-medium">Voluntarios inscritos en las convocatorias de tu refugio.</p>
        </div>
        <div class="flex gap-2">
          <button
            class="px-4 py-2 bg-cream/30 hover:bg-olive/10 hover:text-olive rounded-xl text-sm font-bold transition-all text-dark/70 border border-black/5"
            @click="load"
          >
            Actualizar
          </button>
          <button
            v-if="filtered.length > 0"
            class="px-4 py-2 bg-olive/10 text-olive hover:bg-olive hover:text-white rounded-xl text-sm font-bold transition-all flex items-center gap-1.5"
            @click="exportCsv"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Exportar CSV
          </button>
        </div>
      </div>

      <div class="h-px w-full bg-black/5 my-6"></div>

      <div class="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div class="relative flex-1 min-w-[200px]">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            v-model="search"
            type="search"
            placeholder="Buscar por nombre o convocatoria…"
            class="w-full rounded-xl border border-black/5 bg-cream/30 pl-10 pr-4 py-3 text-sm font-medium text-heading placeholder:text-dark/40 focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all"
          />
        </div>
        <div class="flex gap-2 bg-cream/30 p-1.5 rounded-xl border border-black/5 overflow-x-auto hide-scrollbar">
          <button
            v-for="tab in [
              { key: 'activa', label: 'Activas', count: counters.activa },
              { key: 'aceptada', label: 'Aceptadas', count: counters.aceptada },
              { key: 'rechazada', label: 'Rechazadas', count: counters.rechazada },
              { key: 'cancelada', label: 'Canceladas', count: counters.cancelada },
              { key: 'todas', label: 'Todas', count: counters.total },
            ]"
            :key="tab.key"
            class="px-4 py-2 text-sm font-bold rounded-lg transition-all whitespace-nowrap"
            :class="filter === tab.key
              ? 'bg-white text-olive shadow-sm border border-black/5'
              : 'text-dark/50 hover:text-dark hover:bg-black/5'"
            @click="filter = tab.key; showAll = false"
          >
            {{ tab.label }} <span class="text-xs opacity-60">({{ tab.count }})</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="filterConvocatoria" class="bg-olive/5 border border-olive/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
      <div class="flex items-center gap-2 text-sm">
        <span class="text-dark/70 font-medium">Filtrando por convocatoria:</span>
        <span class="font-extrabold text-heading">{{ activeConvocatoriaTitle }}</span>
      </div>
      <button
        class="text-xs text-olive font-bold hover:underline px-3 py-1.5 bg-white rounded-lg shadow-sm"
        @click="clearConvocatoriaFilter"
      >
        Limpiar filtro
      </button>
    </div>

    <details v-if="groupedByConvocatoria.length > 1" class="bg-white rounded-2xl border border-black/5 shadow-sm p-4 text-sm">
      <summary class="cursor-pointer text-olive font-bold select-none outline-none">
        Ver por convocatoria ({{ groupedByConvocatoria.length }})
      </summary>
      <div class="mt-4 flex flex-wrap gap-2 pt-4 border-t border-black/5">
        <button
          v-for="c in groupedByConvocatoria"
          :key="c.id"
          :class="['px-3 py-2 rounded-xl text-xs font-bold transition-colors border', filterConvocatoria === String(c.id) ? 'bg-olive border-olive text-white shadow-md' : 'bg-cream/30 border-black/5 text-dark/70 hover:bg-cream']"
          @click="setConvocatoriaFilter(c.id)"
        >
          {{ c.title }} <span class="opacity-70">({{ c.count }})</span>
        </button>
      </div>
    </details>

    <p v-if="error" class="bg-red-50 text-red-700 rounded-3xl p-6 text-sm border border-red-100 font-medium">{{ error }}</p>

    <div v-if="loading" class="flex items-center justify-center py-12">
      <AppSpinner size="lg" />
    </div>

    <div v-else-if="filtered.length === 0" class="bg-white rounded-3xl border border-black/5 p-12 text-center shadow-sm">
      <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
        </svg>
      </div>
      <h3 class="text-lg font-bold text-heading">Sin registros</h3>
      <p class="text-dark/50 text-sm mt-1">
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
        class="bg-white rounded-2xl border border-black/5 p-5 hover:shadow-md transition-shadow relative overflow-hidden group"
      >
        <div class="flex flex-col sm:flex-row sm:items-start gap-5">
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-olive/20 to-olive/10 flex items-center justify-center shrink-0 border border-olive/20">
            <span class="text-olive font-extrabold text-xl">{{ (ins.userName || '?')[0].toUpperCase() }}</span>
          </div>
          
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3 flex-wrap mb-1">
              <p class="font-extrabold text-heading text-lg">{{ ins.userName || 'Voluntario' }}</p>
              <span
                :class="ins.estado === 'activa' ? 'bg-green-50 text-green-700 ring-green-500/20' : ins.estado === 'aceptada' ? 'bg-blue-50 text-blue-700 ring-blue-500/20' : ins.estado === 'rechazada' ? 'bg-amber-50 text-amber-700 ring-amber-500/20' : 'bg-muted text-dark/50 ring-dark/10'"
                class="text-xs font-bold px-2.5 py-1 rounded-full ring-1 ring-inset"
              >
                {{ STATUS_LABEL[ins.estado] || ins.estado }}
              </span>
            </div>
            
            <p class="text-sm text-dark/60 font-medium mt-1">
              <span class="text-heading font-semibold">{{ ins.opportunityTitle || 'Convocatoria' }}</span>
              <span class="px-1.5 opacity-40">•</span>
              {{ HELP_LABELS[ins.helpType] || ins.helpType }}
              <span class="px-1.5 opacity-40">•</span>
              {{ ins.formattedDate }}
            </p>
            
            <div class="mt-3 p-3 bg-cream/20 rounded-xl border border-black/5">
              <p v-if="ins.availability" class="text-sm text-dark/80 mb-2">
                <span class="font-bold text-dark/50 text-xs uppercase tracking-wide block mb-1">Disponibilidad</span> 
                {{ ins.availability }}
              </p>
              <p v-if="ins.message" class="text-sm text-dark/70 italic relative pl-4 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-olive/20 before:rounded-full">
                "{{ ins.message }}"
              </p>
            </div>
            
            <p v-if="(ins.estado === 'cancelada' || ins.estado === 'rechazada') && ins.motivoCancelacion" class="text-sm text-red-600/80 mt-3 font-medium bg-red-50 p-3 rounded-xl border border-red-100">
              <span class="font-bold">Motivo:</span> {{ ins.motivoCancelacion }}
              <span v-if="ins.fechaCancelacion" class="text-dark/40 block text-xs mt-1">Cancelado el {{ formatDateTime(ins.fechaCancelacion) }}</span>
            </p>
          </div>
          
          <div v-if="ins.estado === 'activa'" class="flex flex-row sm:flex-col gap-2 shrink-0 self-end sm:self-start w-full sm:w-auto mt-4 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button
              class="flex-1 sm:flex-none text-center bg-green-50 text-green-700 hover:bg-green-500 hover:text-white text-sm font-bold px-4 py-2 rounded-xl transition-all border border-green-100 shadow-sm"
              @click="openModal('accept', ins.id)"
            >
              Aceptar
            </button>
            <button
              class="flex-1 sm:flex-none text-center bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-white text-sm font-bold px-4 py-2 rounded-xl transition-all border border-amber-100 shadow-sm"
              @click="openModal('reject', ins.id)"
            >
              Rechazar
            </button>
            <button
              class="flex-1 sm:flex-none text-center bg-red-50 text-red-700 hover:bg-red-500 hover:text-white text-sm font-bold px-4 py-2 rounded-xl transition-all border border-red-100 shadow-sm"
              @click="openModal('cancel', ins.id)"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="filtered.length > ITEMS_PER_PAGE"
        class="text-center mt-6"
      >
        <button
          v-if="!showAll"
          class="text-sm font-bold text-olive hover:text-olive/80 transition-colors px-6 py-2.5 bg-olive/5 rounded-full"
          @click="showAll = true"
        >
          Ver más ({{ filtered.length - ITEMS_PER_PAGE }} restantes)
        </button>
        <button
          v-else
          class="text-sm font-bold text-dark/50 hover:text-dark/70 transition-colors px-6 py-2.5 bg-black/5 rounded-full"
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
