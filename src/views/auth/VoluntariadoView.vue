<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { VolunteerRepository } from '@/infrastructure/repositories/VolunteerRepository'
import { GetVolunteerOpportunitiesUseCase } from '@/application/use-cases/volunteer/GetVolunteerOpportunitiesUseCase'

const router = useRouter()
const repo = new VolunteerRepository()
const useCase = new GetVolunteerOpportunitiesUseCase(repo)

const opportunities = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    opportunities.value = await useCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar convocatorias.'
  } finally {
    loading.value = false
  }
})

const HELP_ICONS = {
  paseos: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
  limpieza: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
  transporte: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
  atencion: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
}

function goToInscribirse(opp) {
  router.push(`/voluntariado/inscribirse/${opp.id}`)
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-7xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <div class="mb-8">
        <h1 class="text-3xl md:text-4xl font-extrabold text-olive">Voluntariado</h1>
        <p class="mt-2 text-dark text-lg">
          Encuentra convocatorias abiertas en los refugios y elige cómo ayudar.
        </p>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-32">
        <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
      </div>

      <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
        {{ error }}
      </div>

      <div v-else-if="opportunities.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
        <p class="text-dark/60">No hay convocatorias abiertas por ahora.</p>
      </div>

      <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="opp in opportunities"
          :key="opp.id"
          class="bg-white rounded-xl border border-muted p-5 flex flex-col gap-4 hover:shadow-md transition-shadow"
        >
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" :d="HELP_ICONS[opp.helpType] || HELP_ICONS.paseos" />
              </svg>
            </div>
            <div>
              <h3 class="font-bold text-heading text-sm">{{ opp.title }}</h3>
              <p class="text-xs text-dark/60">{{ opp.shelterName }}, {{ opp.shelterLocation }}</p>
            </div>
          </div>

          <p class="text-sm text-dark/80 leading-relaxed line-clamp-2">{{ opp.description }}</p>

          <div class="flex flex-wrap gap-2">
            <span class="bg-muted text-dark text-xs font-medium px-2.5 py-1 rounded-full">
              {{ opp.helpTypeLabel }}
            </span>
            <span class="bg-olive/10 text-olive text-xs font-medium px-2.5 py-1 rounded-full">
              {{ opp.formattedDate }}
            </span>
          </div>

          <p class="text-xs text-dark/50">{{ opp.requiredProfile }}</p>

          <button
            class="mt-auto w-full bg-olive text-white text-sm font-medium rounded-md py-2.5 hover:opacity-90 transition-opacity"
            @click="goToInscribirse(opp)"
          >
            Inscribirme
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
