<script setup>
import { ref, onMounted, computed } from 'vue'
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

const sortedApplications = computed(() => {
  return [...props.applications].sort((a, b) => {
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateB - dateA;
  })
})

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
    <div class="bg-white rounded-3xl border border-black/5 shadow-sm p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-extrabold text-heading">Postulaciones ({{ applications.length }})</h2>
          <p class="text-sm text-dark/50 mt-1 font-medium">Revisa las solicitudes de adopción recibidas.</p>
        </div>
        <button
          v-if="applications.length > 0"
          class="inline-flex items-center gap-2 px-4 py-2 bg-cream/30 border border-black/5 rounded-xl text-sm font-bold text-dark/70 hover:bg-olive/10 hover:text-olive hover:border-olive/20 transition-all shrink-0"
          @click="exportCsv"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
          Exportar CSV
        </button>
      </div>
    </div>

    <div v-if="error" class="bg-red-50 text-red-700 rounded-2xl p-4 text-sm font-medium flex items-center gap-3 border border-red-100 shadow-sm">
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
      {{ error }}
    </div>

    <div v-if="applications.length === 0" class="bg-white rounded-3xl border border-black/5 p-12 text-center shadow-sm">
      <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      </div>
      <h3 class="text-lg font-bold text-heading">Bandeja limpia</h3>
      <p class="text-dark/50 text-sm mt-1">No hay postulaciones recibidas por el momento.</p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="app in sortedApplications"
        :key="app.id"
        class="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden transition-all duration-300"
        :class="{'ring-2 ring-olive/20 shadow-md': expandedId === app.id}"
      >
        <div class="p-4 sm:p-5 flex items-center gap-4 cursor-pointer hover:bg-cream/20 transition-colors group" @click="toggleExpand(app.id)">
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-olive/10 to-olive/20 flex items-center justify-center shrink-0 border border-olive/20 group-hover:scale-105 transition-transform">
            <span class="text-olive font-extrabold text-lg">{{ app.animalName?.[0] ?? '?' }}</span>
          </div>

          <div class="flex-1 min-w-0">
            <p class="font-extrabold text-heading truncate text-base group-hover:text-olive transition-colors">
              {{ app.animalName }}
            </p>
            <p class="text-sm font-medium text-dark/50 flex items-center gap-1.5 mt-0.5">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
              <span class="truncate">{{ app.userName }}</span>
              <span class="px-1.5 opacity-30">•</span>
              <span class="truncate">{{ app.formattedDate }}</span>
            </p>
          </div>

          <span
            :class="getAdoptionStatusClass(app.status)"
            class="text-xs font-bold px-3 py-1.5 rounded-full shrink-0 flex items-center gap-1.5"
          >
            <span v-if="app.status === 'pendiente'" class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            {{ app.statusLabel }}
          </span>

          <div class="w-8 h-8 rounded-full flex items-center justify-center bg-cream/30 text-dark/40 group-hover:bg-olive/10 group-hover:text-olive transition-colors shrink-0">
            <svg
              :class="['w-5 h-5 transition-transform duration-300', expandedId === app.id ? 'rotate-180' : '']"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        <!-- Expanded Content -->
        <div v-show="expandedId === app.id" class="border-t border-black/5 bg-cream/10">
          <div class="p-5 sm:p-6 space-y-6">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              
              <!-- Contact Info -->
              <div class="space-y-4 col-span-1 lg:col-span-2">
                <h4 class="text-xs font-extrabold text-dark/40 uppercase tracking-widest flex items-center gap-2">
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Contacto del solicitante
                </h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="bg-white p-3.5 rounded-xl border border-black/5 shadow-sm">
                    <p class="text-xs font-bold text-dark/40 mb-0.5">Email</p>
                    <a v-if="app.email" :href="`mailto:${app.email}`" class="text-sm font-semibold text-olive hover:underline truncate block">{{ app.email }}</a>
                    <p v-else class="text-sm font-medium text-dark/40">No registrado</p>
                  </div>
                  <div class="bg-white p-3.5 rounded-xl border border-black/5 shadow-sm">
                    <p class="text-xs font-bold text-dark/40 mb-0.5">Teléfono</p>
                    <a v-if="app.phone" :href="`tel:${app.phone}`" class="text-sm font-semibold text-olive hover:underline truncate block">{{ app.phone }}</a>
                    <p v-else class="text-sm font-medium text-dark/40">No registrado</p>
                  </div>
                  <div class="bg-white p-3.5 rounded-xl border border-black/5 shadow-sm sm:col-span-2">
                    <p class="text-xs font-bold text-dark/40 mb-0.5">Dirección y Ubicación</p>
                    <p v-if="app.address" class="text-sm font-semibold text-heading">{{ app.address }}</p>
                    <p v-if="app.region || app.comuna" class="text-sm font-medium text-dark/60 mt-1">
                      {{ [app.comuna, app.region].filter(Boolean).join(', ') }}
                    </p>
                    <p v-if="!app.address && !app.region && !app.comuna" class="text-sm font-medium text-dark/40">No registrada</p>
                  </div>
                </div>
              </div>

              <!-- Lifestyle -->
              <div class="space-y-4 col-span-1">
                <h4 class="text-xs font-extrabold text-dark/40 uppercase tracking-widest flex items-center gap-2">
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                  Estilo de Vida
                </h4>
                <div class="flex flex-col gap-3">
                  <div class="flex justify-between items-center bg-white p-2.5 rounded-lg border border-black/5">
                    <span class="text-xs font-bold text-dark/50">Vivienda</span>
                    <span class="text-xs font-extrabold text-heading">{{ HOUSING_LABELS[app.housingType] || app.housingType || '—' }}</span>
                  </div>
                  <div class="flex justify-between items-center bg-white p-2.5 rounded-lg border border-black/5">
                    <span class="text-xs font-bold text-dark/50">Actividad</span>
                    <span class="text-xs font-extrabold text-heading">{{ ACTIVITY_LABELS[app.nivelActividad] || app.nivelActividad || '—' }}</span>
                  </div>
                  <div class="flex justify-between items-center bg-white p-2.5 rounded-lg border border-black/5">
                    <span class="text-xs font-bold text-dark/50">Horas solo</span>
                    <span class="text-xs font-extrabold text-heading">{{ app.hoursAlone !== null ? `${app.hoursAlone} hrs` : '—' }}</span>
                  </div>
                  <div class="flex justify-between items-center bg-white p-2.5 rounded-lg border border-black/5">
                    <span class="text-xs font-bold text-dark/50">Niños / Mascotas</span>
                    <span class="text-xs font-extrabold text-heading flex gap-2">
                      <span :class="app.hasChildren ? 'text-olive' : 'text-dark/40'">👶 {{ app.hasChildren ? 'Sí' : 'No' }}</span>
                      <span :class="app.hasOtherPets ? 'text-olive' : 'text-dark/40'">🐶 {{ app.hasOtherPets ? 'Sí' : 'No' }}</span>
                    </span>
                  </div>
                </div>
              </div>

            </div>

            <!-- Descriptive Fields -->
            <div class="space-y-4">
              <div v-if="app.descripcionEspacio" class="bg-white p-4 rounded-xl border border-black/5 shadow-sm">
                <p class="text-xs font-extrabold text-dark/40 uppercase tracking-widest mb-1.5">Descripción del espacio</p>
                <p class="text-sm font-medium text-dark/80 leading-relaxed">{{ app.descripcionEspacio }}</p>
              </div>
              
              <div v-if="app.otherPetsDetail" class="bg-white p-4 rounded-xl border border-black/5 shadow-sm">
                <p class="text-xs font-extrabold text-dark/40 uppercase tracking-widest mb-1.5">Otras mascotas</p>
                <p class="text-sm font-medium text-dark/80 leading-relaxed">{{ app.otherPetsDetail }}</p>
              </div>
            </div>
          </div>
          
          <!-- Action Buttons -->
          <div class="border-t border-black/5 p-4 sm:p-5 bg-white flex flex-wrap justify-end gap-3">
            <template v-if="app.status === 'pendiente'">
              <button
                class="px-5 py-2.5 bg-red-50 text-red-700 hover:bg-red-500 hover:text-white rounded-xl text-sm font-bold transition-all shadow-sm flex items-center gap-2"
                @click="handleReject(app)"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                Rechazar
              </button>
              <button
                class="px-5 py-2.5 bg-olive text-white hover:bg-olive/90 rounded-xl text-sm font-bold transition-all shadow-md shadow-olive/20 hover:-translate-y-0.5 flex items-center gap-2"
                @click="handleApprove(app)"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                Aprobar solicitud
              </button>
            </template>
            
            <template v-if="app.status === 'aprobada'">
              <button
                class="px-5 py-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl text-sm font-bold transition-all shadow-md shadow-blue-600/20 hover:-translate-y-0.5 flex items-center gap-2"
                @click="handleConfirmarEntrega(app)"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" /></svg>
                Confirmar adopción finalizada
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
