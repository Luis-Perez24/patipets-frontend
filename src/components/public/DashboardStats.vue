<script setup>
import { ref, onMounted } from 'vue'
import { ShelterRepository } from '@/infrastructure/repositories/ShelterRepository'
import { GetPublicDashboardStatsUseCase } from '@/application/use-cases/admin/GetPublicDashboardStatsUseCase'

const repo = new ShelterRepository()
const useCase = new GetPublicDashboardStatsUseCase(repo)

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

const STAT_CARDS = [
  { key: 'availableAnimals', label: 'Animales disponibles', icon: 'heart' },
  { key: 'totalAdoptions', label: 'Adopciones concretadas', icon: 'check' },
  { key: 'approvedShelters', label: 'Refugios registrados', icon: 'building' },
  { key: 'totalUsers', label: 'Usuarios activos', icon: 'users' },
]
</script>

<template>
  <section class="bg-cream py-16">
    <div class="max-w-7xl mx-auto px-4 md:px-8">
      <div class="text-center mb-10">
        <h2 class="text-3xl md:text-4xl font-extrabold text-olive">Impacto de la Comunidad</h2>
        <p class="mt-2 text-dark/70 text-lg">Gracias a todos los que hacen posible esta red de apoyo animal</p>
      </div>

      <div v-if="loading" class="flex justify-center py-12">
        <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
      </div>

      <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-center text-sm">
        {{ error }}
      </div>

      <div v-else-if="stats" class="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          v-for="card in STAT_CARDS"
          :key="card.key"
          class="bg-white rounded-xl border border-muted p-6 text-center hover:shadow-card-hover transition-shadow"
        >
          <div class="w-12 h-12 rounded-full bg-olive/10 flex items-center justify-center mx-auto mb-4">
            <svg v-if="card.icon === 'heart'" class="w-6 h-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
            <svg v-else-if="card.icon === 'check'" class="w-6 h-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <svg v-else-if="card.icon === 'building'" class="w-6 h-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
            </svg>
            <svg v-else class="w-6 h-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          </div>
          <p class="text-3xl font-extrabold text-heading">{{ stats[card.key] }}</p>
          <p class="text-sm text-dark/60 mt-1">{{ card.label }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
