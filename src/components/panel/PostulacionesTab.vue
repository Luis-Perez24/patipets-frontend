<script setup>
import { ref, onMounted } from 'vue'
import { UpdateAdoptionStatusUseCase } from '@/application/use-cases/adoption/UpdateAdoptionStatusUseCase'
import { getAdoptionStatusClass } from '@/utils/statusStyles'
import { useRepositories } from '@/composables/useRepositories'

defineProps({
  applications: { type: Array, required: true },
})
const emit = defineEmits(['refresh'])

const { adoption: repo } = useRepositories()
const updateStatusUseCase = new UpdateAdoptionStatusUseCase(repo)
const error = ref('')

onMounted(() => { error.value = '' })

async function handleApprove(app) {
  error.value = ''
  try {
    await updateStatusUseCase.approve(app.id)
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al aprobar postulación.'
  }
}

async function handleReject(app) {
  error.value = ''
  try {
    await updateStatusUseCase.reject(app.id)
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al rechazar postulación.'
  }
}

async function handleConfirmarEntrega(app) {
  error.value = ''
  try {
    await updateStatusUseCase.confirmarEntrega(app.id)
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al confirmar la entrega.'
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <h2 class="text-xl font-bold text-heading">Postulaciones ({{ applications.length }})</h2>

    <div v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ error }}
    </div>

    <div v-if="applications.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">No hay postulaciones recibidas.</p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="app in applications"
        :key="app.id"
        class="bg-white rounded-xl border border-muted p-4 flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0">
          <span class="text-olive font-bold text-sm">{{ app.animalName?.[0] ?? '?' }}</span>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-semibold text-heading truncate">
            {{ app.animalName }}
          </p>
          <p class="text-xs text-dark/60">
            {{ app.userName }} · {{ app.formattedDate }}
          </p>
        </div>

        <span
          :class="getAdoptionStatusClass(app.status)"
          class="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
        >
          {{ app.statusLabel }}
        </span>

        <div v-if="app.status === 'pendiente'" class="flex gap-1.5 shrink-0">
          <button
            class="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-green-200 transition-colors"
            @click="handleApprove(app)"
          >
            Aprobar
          </button>
          <button
            class="bg-red-100 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-200 transition-colors"
            @click="handleReject(app)"
          >
            Rechazar
          </button>
        </div>

        <div v-else-if="app.status === 'aprobada'" class="flex gap-1.5 shrink-0">
          <button
            class="bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-blue-200 transition-colors"
            @click="handleConfirmarEntrega(app)"
          >
            Confirmar entrega
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
