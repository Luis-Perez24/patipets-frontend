<script setup>
import { ref, onMounted } from 'vue'
import { ShelterRepository } from '@/infrastructure/repositories/ShelterRepository'
import { GetDashboardStatsUseCase } from '@/application/use-cases/admin/GetDashboardStatsUseCase'

const repo = new ShelterRepository()
const useCase = new GetDashboardStatsUseCase(repo)

const stats = ref(null)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    stats.value = await useCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar estadísticas.'
  } finally {
    loading.value = false
  }
})

const CARDS = [
  { key: 'totalAnimals', label: 'Total animales', color: 'bg-blue-100 text-blue-700' },
  { key: 'availableAnimals', label: 'Disponibles', color: 'bg-green-100 text-green-700' },
  { key: 'totalAdoptions', label: 'Adopciones', color: 'bg-purple-100 text-purple-700' },
  { key: 'pendingRequests', label: 'Solicitudes de refugio pendientes', color: 'bg-amber-100 text-amber-700' },
  { key: 'approvedShelters', label: 'Refugios aprobados', color: 'bg-teal-100 text-teal-700' },
  { key: 'totalUsers', label: 'Usuarios registrados', color: 'bg-indigo-100 text-indigo-700' },
  { key: 'blockedUsers', label: 'Usuarios bloqueados', color: 'bg-red-100 text-red-700' },
]
</script>

<template>
  <div class="flex flex-col gap-6">
    <h2 class="text-xl font-bold text-heading">Dashboard Global</h2>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ error }}
    </div>

    <div v-else-if="stats" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="card in CARDS"
        :key="card.key"
        class="bg-white rounded-xl border border-muted p-5 flex flex-col gap-1"
      >
        <span class="text-2xl font-extrabold text-heading">{{ stats[card.key] }}</span>
        <span class="text-sm text-dark/60">{{ card.label }}</span>
      </div>
    </div>
  </div>
</template>
