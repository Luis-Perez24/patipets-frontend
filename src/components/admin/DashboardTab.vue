<script setup>
import { ref, onMounted, computed } from 'vue'
import { GetDashboardStatsUseCase } from '@/application/use-cases/admin/GetDashboardStatsUseCase'
import { useRepositories } from '@/composables/useRepositories'
import AppSpinner from '@/components/ui/AppSpinner.vue'

const { shelter: repo } = useRepositories()
const useCase = new GetDashboardStatsUseCase(repo)

const stats = ref(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    stats.value = await useCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar estadísticas.'
  } finally {
    loading.value = false
  }
}

onMounted(load)

// Helper computeds for the CSS progress bars
const adoptionRate = computed(() => {
  if (!stats.value) return 0
  const total = (stats.value.availableAnimals || 0) + (stats.value.totalAdoptions || 0)
  return total > 0 ? Math.round(((stats.value.totalAdoptions || 0) / total) * 100) : 0
})

const shelterApprovalRate = computed(() => {
  if (!stats.value) return 0
  const total = (stats.value.pendingRequests || 0) + (stats.value.approvedShelters || 0)
  return total > 0 ? Math.round(((stats.value.approvedShelters || 0) / total) * 100) : 0
})

const ICONS = {
  paw: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z"/></svg>',
  check: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>',
  heart: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"/></svg>',
  clock: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>',
  building: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"/></svg>',
  users: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/></svg>',
}
</script>

<template>
  <div class="flex flex-col gap-10">
    <div v-if="loading" class="flex items-center justify-center py-20">
      <AppSpinner size="lg" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm flex items-center justify-between">
      <span>{{ error }}</span>
      <button class="text-sm font-semibold underline hover:no-underline" @click="load">Reintentar</button>
    </div>

    <div v-else-if="!stats" class="bg-white rounded-xl border border-muted p-10 text-center">
      <svg class="w-12 h-12 mx-auto text-dark/20 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
      </svg>
      <p class="text-dark/60 font-medium">No hay datos disponibles</p>
    </div>

    <template v-else>
      <!-- Resumen General -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Usuarios Totales -->
        <div class="bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-indigo-500/10 blur-2xl group-hover:bg-indigo-500/20 transition-colors"></div>
          <div class="flex items-center gap-4 mb-4 relative z-10">
            <div class="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0" v-html="ICONS.users" />
            <div>
              <p class="text-sm font-semibold text-dark/50">Usuarios Registrados</p>
              <h3 class="text-3xl font-extrabold text-heading">{{ stats.totalUsers }}</h3>
            </div>
          </div>
        </div>

        <!-- Adopciones -->
        <div class="bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-emerald-500/10 blur-2xl group-hover:bg-emerald-500/20 transition-colors"></div>
          <div class="flex items-center gap-4 mb-4 relative z-10">
            <div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0" v-html="ICONS.heart" />
            <div>
              <p class="text-sm font-semibold text-dark/50">Adopciones Exitosas</p>
              <h3 class="text-3xl font-extrabold text-heading">{{ stats.totalAdoptions }}</h3>
            </div>
          </div>
        </div>

        <!-- Animales Disponibles -->
        <div class="bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-sky-500/10 blur-2xl group-hover:bg-sky-500/20 transition-colors"></div>
          <div class="flex items-center gap-4 mb-4 relative z-10">
            <div class="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0" v-html="ICONS.paw" />
            <div>
              <p class="text-sm font-semibold text-dark/50">Animales Disponibles</p>
              <h3 class="text-3xl font-extrabold text-heading">{{ stats.availableAnimals }}</h3>
            </div>
          </div>
        </div>

        <!-- Refugios Aprobados -->
        <div class="bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
          <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-amber-500/10 blur-2xl group-hover:bg-amber-500/20 transition-colors"></div>
          <div class="flex items-center gap-4 mb-4 relative z-10">
            <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0" v-html="ICONS.building" />
            <div>
              <p class="text-sm font-semibold text-dark/50">Refugios Activos</p>
              <h3 class="text-3xl font-extrabold text-heading">{{ stats.approvedShelters }}</h3>
            </div>
          </div>
        </div>
      </div>

      <!-- Gráficos Visuales CSS -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Tasa de Adopción -->
        <div class="bg-white rounded-2xl border border-black/5 p-8 shadow-sm">
          <h3 class="text-lg font-bold text-heading mb-6">Tasa de Adopción Histórica</h3>
          
          <div class="flex items-end gap-4 mb-4">
            <span class="text-5xl font-extrabold text-emerald-500">{{ adoptionRate }}%</span>
            <span class="text-sm font-medium text-dark/50 mb-1.5">de todos los animales registrados han encontrado hogar.</span>
          </div>
          
          <div class="w-full h-4 bg-muted/30 rounded-full overflow-hidden mt-6">
            <div 
              class="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-out" 
              :style="{ width: `${adoptionRate}%` }"
            ></div>
          </div>
          
          <div class="flex justify-between mt-3 text-sm font-medium">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span class="text-dark/70">Adoptados ({{ stats.totalAdoptions }})</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-muted"></span>
              <span class="text-dark/70">Buscando hogar ({{ stats.availableAnimals }})</span>
            </div>
          </div>
        </div>

        <!-- Estado de Refugios -->
        <div class="bg-white rounded-2xl border border-black/5 p-8 shadow-sm">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-lg font-bold text-heading">Estado de Refugios</h3>
            <span v-if="stats.pendingRequests > 0" class="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full animate-pulse">
              {{ stats.pendingRequests }} solicitudes pendientes
            </span>
          </div>
          
          <div class="flex items-end gap-4 mb-4">
            <span class="text-5xl font-extrabold text-amber-500">{{ shelterApprovalRate }}%</span>
            <span class="text-sm font-medium text-dark/50 mb-1.5">tasa de aprobación de refugios solicitados.</span>
          </div>
          
          <div class="w-full h-4 bg-muted/30 rounded-full overflow-hidden mt-6 flex">
            <div 
              class="h-full bg-amber-500 rounded-l-full transition-all duration-1000 ease-out" 
              :style="{ width: `${shelterApprovalRate}%` }"
            ></div>
            <div 
              class="h-full bg-amber-200 transition-all duration-1000 ease-out" 
              :class="{ 'rounded-r-full': true }"
              :style="{ width: `${100 - shelterApprovalRate}%` }"
            ></div>
          </div>
          
          <div class="flex justify-between mt-3 text-sm font-medium">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-amber-500"></span>
              <span class="text-dark/70">Aprobados ({{ stats.approvedShelters }})</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-amber-200"></span>
              <span class="text-dark/70">Pendientes ({{ stats.pendingRequests }})</span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
