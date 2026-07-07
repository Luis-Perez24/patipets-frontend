<script setup>
import { ref, onMounted } from 'vue'
import { UpdateAdoptionStatusUseCase } from '@/application/use-cases/adoption/UpdateAdoptionStatusUseCase'
import { getAdoptionStatusClass } from '@/utils/statusStyles'
import { useRepositories } from '@/composables/useRepositories'

const props = defineProps({
  applications: { type: Array, required: true },
})
const emit = defineEmits(['refresh'])

const { adoption: repo } = useRepositories()
const updateStatusUseCase = new UpdateAdoptionStatusUseCase(repo)
const error = ref('')
const expandedId = ref(null)

const HOUSING_LABELS = {
  CASA_CON_PATIO: 'Casa con patio',
  CASA_SIN_PATIO: 'Casa sin patio',
  DEPARTAMENTO: 'Departamento',
  OTRO: 'Otro',
}

const ACTIVITY_LABELS = {
  BAJO: 'Bajo',
  MODERADO: 'Moderado',
  ALTO: 'Alto',
}

onMounted(() => { error.value = '' })

function toggleExpand(id) {
  expandedId.value = expandedId.value === id ? null : id
}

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

function exportCsv() {
  const headers = ['Animal', 'Adoptante', 'Estado', 'Fecha', 'Email', 'Teléfono', 'Vivienda', 'Actividad', 'Niños', 'Otras mascotas']
  const rows = props.applications.map(app => [
    app.animalName || '',
    app.userName || '',
    app.statusLabel,
    app.formattedDate,
    app.email || '',
    app.phone || '',
    app.housingType || '',
    app.nivelActividad || '',
    app.hasChildren ? 'Sí' : 'No',
    app.hasOtherPets ? 'Sí' : 'No',
  ])
  const csv = [headers, ...rows]
    .map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `postulaciones-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between flex-wrap gap-3">
      <h2 class="text-xl font-bold text-heading">Postulaciones ({{ applications.length }})</h2>
      <button
        v-if="applications.length > 0"
        class="text-sm text-olive font-medium hover:underline"
        @click="exportCsv"
      >
        Exportar CSV
      </button>
    </div>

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
        class="bg-white rounded-xl border border-muted overflow-hidden"
      >
        <div class="p-4 flex items-center gap-4 cursor-pointer hover:bg-muted/30 transition-colors" @click="toggleExpand(app.id)">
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

          <svg
            :class="['w-4 h-4 text-dark/40 transition-transform shrink-0', expandedId === app.id ? 'rotate-180' : '']"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        <div v-if="expandedId === app.id" class="border-t border-muted bg-muted/20 p-4 space-y-3 text-sm">
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <p class="text-xs text-dark/50">Email</p>
              <a v-if="app.email" :href="`mailto:${app.email}`" class="font-medium text-olive hover:underline break-all">{{ app.email }}</a>
              <p v-else class="text-dark/40">No registrado</p>
            </div>
            <div>
              <p class="text-xs text-dark/50">Teléfono</p>
              <a v-if="app.phone" :href="`tel:${app.phone}`" class="font-medium text-olive hover:underline">{{ app.phone }}</a>
              <p v-else class="text-dark/40">No registrado</p>
            </div>
            <div v-if="app.address">
              <p class="text-xs text-dark/50">Dirección</p>
              <p class="font-medium text-heading">{{ app.address }}</p>
            </div>
            <div v-if="app.housingType">
              <p class="text-xs text-dark/50">Vivienda</p>
              <p class="font-medium text-heading">{{ HOUSING_LABELS[app.housingType] || app.housingType }}</p>
            </div>
            <div v-if="app.nivelActividad">
              <p class="text-xs text-dark/50">Nivel de actividad</p>
              <p class="font-medium text-heading">{{ ACTIVITY_LABELS[app.nivelActividad] || app.nivelActividad }}</p>
            </div>
            <div v-if="app.hoursAlone !== null && app.hoursAlone !== undefined">
              <p class="text-xs text-dark/50">Horas solo al día</p>
              <p class="font-medium text-heading">{{ app.hoursAlone }}</p>
            </div>
            <div>
              <p class="text-xs text-dark/50">Tiene niños</p>
              <p class="font-medium text-heading">{{ app.hasChildren ? 'Sí' : 'No' }}</p>
            </div>
            <div>
              <p class="text-xs text-dark/50">Otras mascotas</p>
              <p class="font-medium text-heading">{{ app.hasOtherPets ? 'Sí' : 'No' }}</p>
            </div>
          </div>
          <div v-if="app.descripcionEspacio">
            <p class="text-xs text-dark/50">Descripción del espacio</p>
            <p class="text-heading">{{ app.descripcionEspacio }}</p>
          </div>
          <div v-if="app.otherPetsDetail" class="text-xs text-dark/60">
            Detalle de otras mascotas: {{ app.otherPetsDetail }}
          </div>
        </div>

        <div v-if="expandedId === app.id" class="border-t border-muted p-4 flex justify-end gap-2">
          <button
            v-if="app.status === 'pendiente'"
            class="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-green-200 transition-colors"
            @click="handleApprove(app)"
          >
            Aprobar
          </button>
          <button
            v-if="app.status === 'pendiente'"
            class="bg-red-100 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-200 transition-colors"
            @click="handleReject(app)"
          >
            Rechazar
          </button>
          <button
            v-if="app.status === 'aprobada'"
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
