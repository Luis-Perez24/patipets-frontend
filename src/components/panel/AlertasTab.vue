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
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-heading">Alertas del Refugio</h2>
      <button
        class="bg-olive text-white text-sm font-semibold px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
        @click="toggleForm"
      >
        {{ showForm ? 'Cancelar' : 'Nueva Alerta' }}
      </button>
    </div>

    <form
      v-if="showForm"
      class="bg-white rounded-xl border border-muted p-5 flex flex-col gap-4"
      @submit.prevent="handleSubmit"
    >
      <div>
        <label class="block text-sm font-medium text-heading mb-1">Título *</label>
        <input
          v-model="form.title"
          class="w-full rounded-md border border-border-subtle px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30"
          placeholder="Ej: Necesitamos alimento urgente"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-heading mb-1">Descripción</label>
        <textarea
          v-model="form.description"
          rows="3"
          class="w-full rounded-md border border-border-subtle px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30 resize-none"
          placeholder="Describe la necesidad..."
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-heading mb-1">Nivel de urgencia</label>
        <select
          v-model="form.urgencyLevel"
          class="w-full rounded-md border border-border-subtle px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30"
        >
          <option value="BAJO">Bajo</option>
          <option value="MEDIO">Medio</option>
          <option value="URGENTE">Urgente</option>
        </select>
      </div>

      <p v-if="formError" class="text-sm text-red-600">{{ formError }}</p>

      <button
        type="submit"
        :disabled="submitting"
        class="bg-olive text-white text-sm font-semibold px-4 py-2 rounded-md hover:opacity-90 transition-opacity disabled:opacity-50 self-start"
      >
        {{ submitting ? 'Publicando...' : 'Publicar Alerta' }}
      </button>
    </form>

    <div class="flex flex-col sm:flex-row gap-3 flex-wrap">
      <div class="flex gap-2 flex-wrap">
        <button
          v-for="opt in [ { value: '', label: 'Todas' }, { value: 'activa', label: 'Activas' }, { value: 'resuelta', label: 'Resueltas' } ]"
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

      <select
        v-model="filterUrgency"
        class="text-xs font-semibold rounded-md bg-white border border-muted px-3 py-1.5 text-heading focus:outline-none focus:ring-2 focus:ring-olive/30"
      >
        <option value="">Toda urgencia</option>
        <option value="URGENTE">Urgente</option>
        <option value="MEDIO">Medio</option>
        <option value="BAJO">Bajo</option>
      </select>

      <select
        v-model="sortBy"
        class="text-xs font-semibold rounded-md bg-white border border-muted px-3 py-1.5 text-heading focus:outline-none focus:ring-2 focus:ring-olive/30"
      >
        <option value="date_desc">Más recientes primero</option>
        <option value="date_asc">Más antiguas primero</option>
        <option value="urgency">Por urgencia</option>
      </select>

      <div class="relative flex-1 min-w-[180px]">
        <input
          v-model="search"
          type="search"
          placeholder="Buscar por título..."
          class="w-full text-xs rounded-md bg-white border border-muted pl-9 pr-3 py-1.5 text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/30"
        />
        <svg class="w-4 h-4 text-dark/40 absolute left-2.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      </div>
    </div>

    <div v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ error }}
    </div>

    <div v-else-if="filteredAlerts.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">
        <template v-if="alerts.length === 0">No hay alertas registradas para este refugio.</template>
        <template v-else>No hay alertas con el filtro seleccionado.</template>
      </p>
    </div>

    <div v-else class="flex flex-col gap-4">
      <div
        v-for="alert in filteredAlerts"
        :key="alert.id"
        class="bg-white rounded-xl border border-muted p-5"
      >
        <div class="flex items-start gap-4">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3 flex-wrap">
              <h3 class="font-bold text-heading">{{ alert.title }}</h3>
              <span :class="URGENCY_STYLES[alert.urgencyLevel] || 'bg-gray-100 text-gray-700'" class="text-xs font-semibold px-2.5 py-1 rounded-full">
                {{ alert.urgencyLabel }}
              </span>
              <span class="text-xs text-dark/50">{{ alert.statusLabel }}</span>
            </div>
            <p v-if="alert.description" class="text-sm text-dark/70 mt-2">{{ alert.description }}</p>
            <p class="text-xs text-dark/50 mt-2">{{ alert.formattedDate }}</p>
          </div>

          <div class="flex gap-2 shrink-0">
            <button
              v-if="alert.status === 'activa' && !alert.tipoAyuda"
              :disabled="processing === alert.id"
              class="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1.5 rounded-md hover:bg-green-200 transition-colors disabled:opacity-50"
              @click="handleResolve(alert)"
            >
              {{ processing === alert.id ? 'Resolviendo...' : 'Resolver' }}
            </button>
            <button
              :disabled="processing === alert.id"
              class="bg-red-100 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
              @click="confirmDelete(alert)"
            >
              Eliminar
            </button>
          </div>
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
