<script setup>
import { ref, onMounted } from 'vue'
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

const CATEGORIES = [
  {
    label: 'Animales',
    color: 'emerald',
    cards: [
      { key: 'availableAnimals', label: 'Disponibles', icon: 'check' },
      { key: 'totalAdoptions', label: 'Adopciones', icon: 'heart' },
    ],
  },
  {
    label: 'Refugios',
    color: 'amber',
    cards: [
      { key: 'pendingRequests', label: 'Solicitudes pendientes', icon: 'clock' },
      { key: 'approvedShelters', label: 'Refugios aprobados', icon: 'building' },
    ],
  },
  {
    label: 'Usuarios',
    color: 'blue',
    cards: [
      { key: 'totalUsers', label: 'Usuarios registrados', icon: 'users' },
    ],
  },
]

const CARD_COLORS = {
  emerald: { iconColor: 'text-emerald-500', blobBg: 'bg-emerald-500' },
  amber: { iconColor: 'text-amber-500', blobBg: 'bg-amber-500' },
  blue: { iconColor: 'text-blue-500', blobBg: 'bg-blue-500' },
}

const ICONS = {
  paw: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z"/></svg>',
  check: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>',
  heart: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"/></svg>',
  clock: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>',
  building: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"/></svg>',
  users: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/></svg>',
  shield: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"/></svg>',
}
</script>

<template>
  <div class="flex flex-col gap-8">
    <div>
      <h2 class="text-xl font-bold text-heading">Dashboard Global</h2>
      <p class="text-sm text-dark/50 mt-0.5">Resumen general de la plataforma</p>
    </div>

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
      <p class="text-dark/60 font-medium">No hay datos de estadísticas disponibles</p>
      <p class="text-dark/40 text-sm">Intenta recargar la página más tarde</p>
    </div>

    <template v-if="stats">
      <div v-for="cat in CATEGORIES" :key="cat.label" class="flex flex-col gap-4">
        <h3 class="text-xs font-extrabold text-dark/40 uppercase tracking-widest pl-1">{{ cat.label }}</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="card in cat.cards"
            :key="card.key"
            class="bg-white rounded-2xl border border-black/[0.04] p-6 flex flex-col gap-2 hover:shadow-lg hover:shadow-black/5 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group"
          >
            <!-- Decorative gradient blur -->
            <div class="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"
                 :class="CARD_COLORS[cat.color].blobBg"
            ></div>

            <div class="flex items-center justify-between relative z-10">
              <span class="text-sm font-semibold text-dark/60 tracking-wide">{{ card.label }}</span>
              <div
                :class="CARD_COLORS[cat.color].iconColor"
                class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
                v-html="ICONS[card.icon]"
              />
            </div>
            
            <div class="relative z-10 mt-1">
              <span class="text-4xl font-extrabold text-heading tracking-tight block">{{ stats[card.key] }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
