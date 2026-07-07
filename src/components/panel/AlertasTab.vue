<script setup>
import { ref, computed } from 'vue'
import { CreateAlertUseCase } from '@/application/use-cases/alert/CreateAlertUseCase'
import { ResolveAlertUseCase } from '@/application/use-cases/alert/ResolveAlertUseCase'
import { DeleteAlertUseCase } from '@/application/use-cases/alert/DeleteAlertUseCase'
import { useRepositories } from '@/composables/useRepositories'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
  alerts: { type: Array, required: true },
  shelterId: { type: String, required: true },
  shelterName: { type: String, default: '' },
})

const emit = defineEmits(['refresh'])

const { alert: repo } = useRepositories()
const createUseCase = new CreateAlertUseCase(repo)
const resolveUseCase = new ResolveAlertUseCase(repo)
const deleteUseCase = new DeleteAlertUseCase(repo)

const processing = ref(null)
const error = ref('')
const showDeleteConfirm = ref(false)
const alertToDelete = ref(null)
const showForm = ref(false)
const submitting = ref(false)
const formError = ref('')
const filterStatus = ref('')
const filterUrgency = ref('')
const search = ref('')
const sortBy = ref('date_desc')

const form = ref({
  title: '',
  description: '',
  urgencyLevel: 'MEDIO',
})

const filteredAlerts = computed(() => {
  let result = props.alerts
  if (filterStatus.value) {
    result = result.filter(a => a.status === filterStatus.value)
  }
  if (filterUrgency.value) {
    result = result.filter(a => a.urgencyLevel === filterUrgency.value)
  }
  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase()
    result = result.filter(a => (a.title || '').toLowerCase().includes(q))
  }
  const sorted = [...result]
  if (sortBy.value === 'date_desc') {
    sorted.sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0))
  } else if (sortBy.value === 'date_asc') {
    sorted.sort((a, b) => new Date(a.date || a.createdAt || 0) - new Date(b.date || b.createdAt || 0))
  } else if (sortBy.value === 'urgency') {
    const order = { URGENTE: 0, MEDIO: 1, BAJO: 2 }
    sorted.sort((a, b) => (order[a.urgencyLevel] ?? 99) - (order[b.urgencyLevel] ?? 99))
  }
  return sorted
})

function resetForm() {
  form.value = { title: '', description: '', urgencyLevel: 'MEDIO' }
  formError.value = ''
}

function toggleForm() {
  showForm.value = !showForm.value
  if (showForm.value) resetForm()
}

async function handleSubmit() {
  formError.value = ''
  if (!form.value.title.trim()) {
    formError.value = 'El título es obligatorio'
    return
  }
  submitting.value = true
  try {
    await createUseCase.execute({
      ...form.value,
      shelterId: props.shelterId,
      shelterName: props.shelterName,
    })
    resetForm()
    showForm.value = false
    emit('refresh')
  } catch (e) {
    formError.value = e.message
  } finally {
    submitting.value = false
  }
}

async function handleResolve(alert) {
  if (processing.value !== null) return
  processing.value = alert.id
  error.value = ''
  try {
    await resolveUseCase.execute(alert.id)
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al resolver alerta.'
  } finally {
    processing.value = null
  }
}

function confirmDelete(alert) {
  alertToDelete.value = alert
  showDeleteConfirm.value = true
}

async function handleDelete() {
  if (!alertToDelete.value) return
  processing.value = alertToDelete.value.id
  error.value = ''
  showDeleteConfirm.value = false
  try {
    await deleteUseCase.execute(alertToDelete.value.id)
    alertToDelete.value = null
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al eliminar alerta.'
  } finally {
    processing.value = null
  }
}

const URGENCY_STYLES = {
  BAJO: 'bg-green-100 text-green-700',
  MEDIO: 'bg-amber-100 text-amber-700',
  URGENTE: 'bg-red-100 text-red-700',
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="bg-white rounded-3xl border border-black/5 shadow-sm p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 class="text-2xl font-extrabold text-heading">Alertas del Refugio ({{ alerts.length }})</h2>
          <p class="text-sm text-dark/50 mt-1 font-medium">Gestiona las alertas y necesidades de tu refugio.</p>
        </div>
        <button
          class="bg-olive text-white text-sm font-bold px-5 py-3 rounded-xl hover:bg-olive/90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-olive/20 transition-all flex items-center justify-center gap-2"
          @click="toggleForm"
        >
          <svg v-if="!showForm" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
          <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          {{ showForm ? 'Cancelar' : 'Nueva Alerta' }}
        </button>
      </div>

      <div class="h-px w-full bg-black/5 my-6"></div>

      <div class="flex flex-col sm:flex-row gap-3">
        <div class="flex gap-2 bg-cream/30 p-1.5 rounded-xl border border-black/5">
          <button
            v-for="opt in [ { value: '', label: 'Todas' }, { value: 'activa', label: 'Activas' }, { value: 'resuelta', label: 'Resueltas' } ]"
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
            v-model="filterUrgency"
            class="w-full rounded-xl border border-black/5 bg-cream/30 px-4 py-3 text-sm font-medium text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all appearance-none cursor-pointer"
          >
            <option value="">Toda urgencia</option>
            <option value="URGENTE">Urgente</option>
            <option value="MEDIO">Medio</option>
            <option value="BAJO">Bajo</option>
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
            <option value="urgency">Por urgencia</option>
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

    <form
      v-if="showForm"
      class="bg-white rounded-3xl border border-black/5 shadow-sm p-6 sm:p-8 flex flex-col gap-6"
      @submit.prevent="handleSubmit"
    >
      <div class="flex items-center gap-4 mb-2">
        <div class="w-12 h-12 rounded-xl bg-olive/10 flex items-center justify-center shrink-0">
          <svg class="w-6 h-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div>
          <h3 class="text-xl font-extrabold text-heading">Crear nueva alerta</h3>
          <p class="text-sm text-dark/50 font-medium">Notifica a la comunidad sobre emergencias.</p>
        </div>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-bold text-heading mb-1.5">Título *</label>
          <input
            v-model="form.title"
            class="w-full rounded-xl border border-black/10 bg-cream/30 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30 focus:bg-white transition-all font-medium"
            placeholder="Ej: Necesitamos alimento urgente"
          />
        </div>

        <div>
          <label class="block text-sm font-bold text-heading mb-1.5">Descripción</label>
          <textarea
            v-model="form.description"
            rows="3"
            class="w-full rounded-xl border border-black/10 bg-cream/30 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30 focus:bg-white transition-all resize-none font-medium"
            placeholder="Describe la necesidad detalladamente..."
          />
        </div>

        <div>
          <label class="block text-sm font-bold text-heading mb-1.5">Nivel de urgencia</label>
          <select
            v-model="form.urgencyLevel"
            class="w-full rounded-xl border border-black/10 bg-cream/30 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30 focus:bg-white transition-all font-medium appearance-none cursor-pointer"
          >
            <option value="BAJO">Bajo (Informativo)</option>
            <option value="MEDIO">Medio (Importante)</option>
            <option value="URGENTE">Urgente (Emergencia)</option>
          </select>
        </div>
      </div>

      <p v-if="formError" class="text-sm font-bold text-red-500">{{ formError }}</p>

      <div class="flex justify-end pt-4 border-t border-black/5 mt-2">
        <button
          type="submit"
          :disabled="submitting"
          class="bg-olive text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-olive/90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-olive/20 transition-all disabled:opacity-50"
        >
          {{ submitting ? 'Publicando...' : 'Publicar Alerta' }}
        </button>
      </div>
    </form>

    <div v-if="error" class="bg-red-50 text-red-700 rounded-3xl p-6 text-sm border border-red-100 font-medium">
      {{ error }}
    </div>

    <div v-else-if="filteredAlerts.length === 0" class="bg-white rounded-3xl border border-black/5 p-12 text-center shadow-sm">
      <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 class="text-lg font-bold text-heading">Todo en orden</h3>
      <p class="text-dark/50 text-sm mt-1">
        <template v-if="alerts.length === 0">No hay alertas registradas para este refugio.</template>
        <template v-else>No hay alertas con el filtro seleccionado.</template>
      </p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="alert in filteredAlerts"
        :key="alert.id"
        class="bg-white rounded-2xl border border-black/5 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:shadow-md transition-shadow relative overflow-hidden group"
      >
        <div :class="[
          'absolute left-0 top-0 bottom-0 w-1.5 transition-all',
          alert.urgencyLevel === 'URGENTE' ? 'bg-red-500' : alert.urgencyLevel === 'MEDIO' ? 'bg-amber-500' : 'bg-green-500'
        ]"></div>

        <div class="flex-1 min-w-0 pl-2">
          <div class="flex items-center gap-3 flex-wrap mb-1">
            <h3 class="font-extrabold text-heading text-lg">{{ alert.title }}</h3>
            <span :class="alert.urgencyLevel === 'URGENTE' ? 'bg-red-50 text-red-700 ring-red-500/20' : alert.urgencyLevel === 'MEDIO' ? 'bg-amber-50 text-amber-700 ring-amber-500/20' : 'bg-green-50 text-green-700 ring-green-500/20'" class="text-xs font-bold px-2.5 py-1 rounded-full ring-1 ring-inset">
              {{ alert.urgencyLabel }}
            </span>
            <span v-if="alert.status === 'resuelta'" class="text-xs font-bold px-2.5 py-1 rounded-full bg-muted text-dark/50 ring-1 ring-inset ring-black/10">Resuelta</span>
          </div>
          <p v-if="alert.description" class="text-sm font-medium text-dark/70 mt-2">{{ alert.description }}</p>
          <p class="text-xs font-bold text-dark/40 mt-3">{{ alert.formattedDate }}</p>
        </div>

        <div class="flex items-center gap-2 shrink-0 self-end sm:self-auto opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            v-if="alert.status === 'activa' && !alert.tipoAyuda"
            :disabled="processing === alert.id"
            class="px-4 py-2 bg-cream/30 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl text-sm font-bold transition-all text-dark/70 border border-black/5 disabled:opacity-50"
            @click="handleResolve(alert)"
          >
            {{ processing === alert.id ? 'Resolviendo...' : 'Resolver' }}
          </button>
          <button
            :disabled="processing === alert.id"
            class="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-500 hover:text-white rounded-xl text-sm font-bold transition-all border border-red-100 hover:border-red-500 shadow-sm disabled:opacity-50"
            @click="confirmDelete(alert)"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="showDeleteConfirm"
      title="Eliminar alerta"
      message="¿Eliminar esta alerta permanentemente?"
      confirm-text="Eliminar"
      :danger="true"
      :loading="processing !== null"
      @confirm="handleDelete"
      @cancel="showDeleteConfirm = false; alertToDelete = null"
    />
  </div>
</template>
