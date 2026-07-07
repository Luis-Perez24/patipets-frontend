<script setup>
import { ref, computed, onMounted } from 'vue'
import AppSpinner from '@/components/ui/AppSpinner.vue'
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
    <div class="bg-white rounded-3xl border border-black/5 shadow-sm p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 class="text-2xl font-extrabold text-heading">Apadrinamientos</h2>
          <p class="text-sm text-dark/50 mt-1 font-medium">Personas que apadrinan a tus animales.</p>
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

      <div class="flex gap-2 bg-cream/30 p-1.5 rounded-xl border border-black/5 overflow-x-auto hide-scrollbar">
        <button
          v-for="tab in [
            { key: 'activo', label: 'Activos', count: counters.activo },
            { key: 'cancelado', label: 'Cancelados', count: counters.cancelado },
            { key: 'todos', label: 'Todos', count: counters.total },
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
        <template v-if="filter === 'activo'">Aún no tienes apadrinamientos activos.</template>
        <template v-else-if="filter === 'cancelado'">No hay apadrinamientos cancelados.</template>
        <template v-else>No hay apadrinamientos registrados.</template>
      </p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="ap in visibleItems"
        :key="ap.id"
        class="bg-white rounded-2xl border border-black/5 p-5 hover:shadow-md transition-shadow relative overflow-hidden group"
      >
        <div class="flex flex-col sm:flex-row sm:items-start gap-5">
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-olive/20 to-olive/10 flex items-center justify-center shrink-0 border border-olive/20">
            <span class="text-olive font-extrabold text-xl">{{ (ap.userName || '?')[0].toUpperCase() }}</span>
          </div>
          
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3 flex-wrap mb-1">
              <p class="font-extrabold text-heading text-lg">{{ ap.userName || 'Padrino' }}</p>
              <span
                :class="ap.status === 'activo' ? 'bg-green-50 text-green-700 ring-green-500/20' : 'bg-muted text-dark/50 ring-dark/10'"
                class="text-xs font-bold px-2.5 py-1 rounded-full ring-1 ring-inset"
              >
                {{ ap.statusLabel }}
              </span>
            </div>
            
            <p class="text-sm text-dark/60 font-medium mt-1">
              <span v-if="ap.userEmail" class="opacity-70">{{ ap.userEmail }}</span>
              <span v-if="ap.userEmail" class="px-1.5 opacity-40">•</span>
              Apadrina a <span class="font-bold text-heading">{{ ap.animalName || 'un animal' }}</span>
              <span class="px-1.5 opacity-40">•</span>
              {{ SUPPORT_LABELS[ap.supportType] || ap.supportType }}
              <span class="px-1.5 opacity-40">•</span>
              {{ ap.formattedDate }}
            </p>
            
            <div v-if="ap.commitment" class="mt-3 p-3 bg-cream/20 rounded-xl border border-black/5">
              <p class="text-sm text-dark/70 italic relative pl-4 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-olive/20 before:rounded-full">
                "{{ ap.commitment }}"
              </p>
            </div>
          </div>
          
          <div v-if="ap.status === 'activo'" class="flex gap-2 shrink-0 self-end sm:self-start w-full sm:w-auto mt-4 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button
              class="flex-1 sm:flex-none text-center bg-red-50 text-red-700 hover:bg-red-500 hover:text-white text-sm font-bold px-4 py-2 rounded-xl transition-all border border-red-100 shadow-sm"
              @click="openConfirm(ap.id)"
            >
              Cancelar apadrinamiento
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
