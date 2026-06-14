<script setup>
import { ref, onMounted } from 'vue'
import { AlertRepository } from '@/infrastructure/repositories/AlertRepository'
import { CreateAlertUseCase } from '@/application/use-cases/alert/CreateAlertUseCase'
import { GetAlertsByShelterUseCase } from '@/application/use-cases/alert/GetAlertsByShelterUseCase'
import { ResolveAlertUseCase } from '@/application/use-cases/alert/ResolveAlertUseCase'
import { DeleteAlertUseCase } from '@/application/use-cases/alert/DeleteAlertUseCase'

const props = defineProps({
  shelterId: { type: String, required: true },
  shelterName: { type: String, default: '' },
})

const emit = defineEmits(['refresh'])

const repo = new AlertRepository()
const createUseCase = new CreateAlertUseCase(repo)
const getByShelterUseCase = new GetAlertsByShelterUseCase(repo)
const resolveUseCase = new ResolveAlertUseCase(repo)
const deleteUseCase = new DeleteAlertUseCase(repo)

const alerts = ref([])
const loading = ref(true)
const processing = ref(null)
const error = ref('')
const showForm = ref(false)
const submitting = ref(false)
const formError = ref('')

const form = ref({
  title: '',
  description: '',
  urgencyLevel: 'MEDIO',
})

async function loadAlerts() {
  loading.value = true
  error.value = ''
  try {
    alerts.value = await getByShelterUseCase.execute(props.shelterId)
  } catch (e) {
    error.value = e.message || 'Error al cargar alertas.'
  } finally {
    loading.value = false
  }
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
    form.value = { title: '', description: '', urgencyLevel: 'MEDIO' }
    showForm.value = false
    await loadAlerts()
    emit('refresh')
  } catch (e) {
    formError.value = e.message
  } finally {
    submitting.value = false
  }
}

async function handleResolve(alert) {
  processing.value = alert.id
  error.value = ''
  try {
    await resolveUseCase.execute(alert.id)
    await loadAlerts()
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al resolver alerta.'
  } finally {
    processing.value = null
  }
}

async function handleDelete(alert) {
  if (!confirm('¿Eliminar esta alerta permanentemente?')) return
  processing.value = alert.id
  error.value = ''
  try {
    await deleteUseCase.execute(alert.id)
    await loadAlerts()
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

onMounted(loadAlerts)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-heading">Alertas del Refugio</h2>
      <button
        class="bg-olive text-white text-sm font-semibold px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
        @click="showForm = !showForm"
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
        <span v-if="submitting" class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-1.5 align-middle" />
        Publicar Alerta
      </button>
    </form>

    <div v-if="loading" class="flex items-center justify-center py-12">
      <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ error }}
    </div>

    <div v-else-if="alerts.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">No hay alertas registradas para este refugio.</p>
    </div>

    <div v-else class="flex flex-col gap-4">
      <div
        v-for="alert in alerts"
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
              v-if="alert.status === 'activa'"
              :disabled="processing === alert.id"
              class="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1.5 rounded-md hover:bg-green-200 transition-colors disabled:opacity-50"
              @click="handleResolve(alert)"
            >
              Resolver
            </button>
            <button
              :disabled="processing === alert.id"
              class="bg-red-100 text-red-700 text-sm font-semibold px-3 py-1.5 rounded-md hover:bg-red-200 transition-colors disabled:opacity-50"
              @click="handleDelete(alert)"
            >
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
