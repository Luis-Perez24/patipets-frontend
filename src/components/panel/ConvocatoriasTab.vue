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
const filterHelpType = ref('')
const search = ref('')
const sortBy = ref('date_desc')
const showConfirm = ref(false)
const targetId = ref(null)
const processing = ref(false)
const error = ref('')

const filteredOpportunities = computed(() => {
  let result = props.opportunities
  if (filterStatus.value) {
    result = result.filter(o => o.status === filterStatus.value)
  }
  if (filterHelpType.value) {
    result = result.filter(o => o.helpType === filterHelpType.value)
  }
  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase()
    result = result.filter(o => (o.title || '').toLowerCase().includes(q))
  }
  const sorted = [...result]
  if (sortBy.value === 'date_desc') {
    sorted.sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0))
  } else if (sortBy.value === 'date_asc') {
    sorted.sort((a, b) => new Date(a.date || a.createdAt || 0) - new Date(b.date || b.createdAt || 0))
  } else if (sortBy.value === 'title_asc') {
    sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''))
  } else if (sortBy.value === 'title_desc') {
    sorted.sort((a, b) => (b.title || '').localeCompare(a.title || ''))
  }
  return sorted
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
    <div class="bg-white rounded-3xl border border-black/5 shadow-sm p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 class="text-2xl font-extrabold text-heading">Convocatorias ({{ opportunities.length }})</h2>
          <p class="text-sm text-dark/50 mt-1 font-medium">Administra las ofertas de voluntariado de tu refugio.</p>
        </div>
        <button
          class="bg-olive text-white text-sm font-bold px-5 py-3 rounded-xl hover:bg-olive/90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-olive/20 transition-all flex items-center justify-center gap-2"
          @click="showForm = true"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Crear convocatoria
        </button>
      </div>

      <div class="h-px w-full bg-black/5 my-6"></div>

      <div class="flex flex-col sm:flex-row gap-3">
        <div class="flex gap-2 bg-cream/30 p-1.5 rounded-xl border border-black/5">
          <button
            v-for="opt in [ { value: '', label: 'Todas' }, { value: 'abierta', label: 'Abiertas' }, { value: 'cerrada', label: 'Cerradas' } ]"
            :key="opt.value"
            :class="[
              'px-4 py-2 text-sm font-bold rounded-lg transition-all',
              filterStatus === opt.value
                ? 'bg-white text-olive shadow-sm border border-black/5'
                : 'text-dark/50 hover:text-dark hover:bg-black/5'
            ]"
            @click="filterStatus = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>

        <div class="relative min-w-[160px]">
          <select
            v-model="filterHelpType"
            class="w-full rounded-xl border border-black/5 bg-cream/30 px-4 py-3 text-sm font-medium text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all appearance-none cursor-pointer"
          >
            <option value="">Todos los tipos</option>
            <option v-for="(label, key) in HELP_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
          <svg class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </div>

        <div class="relative min-w-[180px]">
          <select
            v-model="sortBy"
            class="w-full rounded-xl border border-black/5 bg-cream/30 px-4 py-3 text-sm font-medium text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all appearance-none cursor-pointer"
          >
            <option value="date_desc">Más recientes primero</option>
            <option value="date_asc">Más antiguas primero</option>
            <option value="title_asc">Título A-Z</option>
            <option value="title_desc">Título Z-A</option>
          </select>
          <svg class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </div>

        <div class="relative flex-1 min-w-[180px]">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="search"
            type="search"
            placeholder="Buscar por título..."
            class="w-full rounded-xl border border-black/5 bg-cream/30 pl-10 pr-4 py-3 text-sm font-medium text-heading placeholder:text-dark/40 focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all"
          />
        </div>
      </div>
    </div>

    <div v-if="filteredOpportunities.length === 0" class="bg-white rounded-3xl border border-black/5 p-12 text-center shadow-sm">
      <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      </div>
      <h3 class="text-lg font-bold text-heading">Sin resultados</h3>
      <p class="text-dark/50 text-sm mt-1">No hay convocatorias con los filtros seleccionados.</p>
    </div>

    <div v-else class="flex flex-col gap-4">
      <div
        v-for="opp in filteredOpportunities"
        :key="opp.id"
        class="bg-white rounded-3xl border border-black/5 border-l-4 border-l-olive/30 p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 shadow-sm"
      >
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-olive/10 to-olive/5 flex items-center justify-center shrink-0 border border-olive/20">
          <svg class="w-7 h-7 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" :d="HELP_ICONS[opp.helpType] || HELP_ICONS.otros" />
          </svg>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-extrabold text-heading truncate text-base">{{ opp.title }}</p>
          <p class="text-sm font-medium text-dark/50 flex items-center gap-1.5 mt-1">
            <span class="truncate">{{ HELP_LABELS[opp.helpType] || opp.helpType }}</span>
            <span class="px-1.5 opacity-30">•</span>
            <span class="truncate">{{ opp.formattedDate }}</span>
          </p>
        </div>

        <span
          :class="opp.status === 'abierta' ? 'bg-emerald-50 text-emerald-700 ring-emerald-500/20' : 'bg-muted text-dark/50 ring-dark/10'"
          class="text-xs font-bold px-3 py-1.5 rounded-full ring-1 ring-inset shrink-0 self-start sm:self-auto"
        >
          {{ opp.statusLabel }}
        </span>

        <div class="flex items-center gap-2 self-end sm:self-auto">
          <button
            class="px-5 py-2.5 bg-cream/50 hover:bg-olive/10 hover:text-olive rounded-xl text-sm font-bold transition-all text-dark/70 border border-black/5 hover:border-olive/20"
            @click="$router.push(`/panel-refugio/${shelterId}?tab=inscripciones&convocatoria=${opp.id}`)"
          >
            Ver inscritos
          </button>
          <button
            class="px-4 py-2.5 bg-white text-dark/50 hover:text-red-600 hover:bg-red-50 rounded-xl text-sm font-bold transition-all border border-black/5 hover:border-red-200"
            @click="confirmDelete(opp.id)"
          >
            Eliminar
          </button>
        </div>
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
