<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { GetVolunteerOpportunitiesUseCase } from '@/application/use-cases/volunteer/GetVolunteerOpportunitiesUseCase'
import { useRepositories } from '@/composables/useRepositories'
import AppSpinner from '@/components/ui/AppSpinner.vue'

const router = useRouter()
const { volunteer: repo } = useRepositories()
const useCase = new GetVolunteerOpportunitiesUseCase(repo)

const opportunities = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    opportunities.value = await useCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar alertas.'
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

function urgencyBorderClass(level) {
  return {
    'border-l-red-400': level === 'URGENTE',
    'border-l-amber-400': level === 'MEDIO',
    'border-l-blue-400': level === 'BAJO',
  }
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
          Alianzas y necesidades activas en los refugios. Elige cómo ayudar.
        </p>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-32">
        <AppSpinner size="lg" />
      </div>

      <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
        {{ error }}
      </div>

      <div v-else-if="opportunities.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
        <p class="text-dark/60">No hay alertas activas por ahora.</p>
      </div>

      <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="opp in opportunities"
          :key="opp.id"
          class="bg-white rounded-xl border border-muted border-l-4 p-5 flex flex-col gap-4 hover:shadow-md transition-shadow"
          :class="urgencyBorderClass(opp.urgencyLevel)"
        >
          <div>
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-bold text-heading text-sm">{{ opp.title }}</h3>
              <span
                class="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
                :class="{
                  'bg-red-100 text-red-700': opp.urgencyLevel === 'URGENTE',
                  'bg-amber-100 text-amber-700': opp.urgencyLevel === 'MEDIO',
                  'bg-blue-100 text-blue-700': opp.urgencyLevel === 'BAJO',
                }"
              >
                {{ opp.urgencyLabel }}
              </span>
            </div>
            <p class="text-xs text-dark/60 mt-1">{{ opp.shelterName }}</p>
          </div>

          <p class="text-sm text-dark/80 leading-relaxed line-clamp-2">{{ opp.description }}</p>

          <div class="flex flex-wrap gap-2">
            <span v-if="opp.helpTypeLabel" class="bg-muted text-dark text-xs font-medium px-2.5 py-1 rounded-full">
              {{ opp.helpTypeLabel }}
            </span>
            <span class="bg-olive/10 text-olive text-xs font-medium px-2.5 py-1 rounded-full">
              {{ opp.formattedDate }}
            </span>
          </div>

          <p v-if="opp.requiredProfile" class="text-xs text-dark/50">{{ opp.requiredProfile }}</p>

          <button
            class="mt-auto w-full bg-olive text-white text-sm font-medium rounded-md py-2.5 hover:opacity-90 transition-opacity"
            @click="goToInscribirse(opp)"
          >
            {{ opp.helpType ? 'Inscribirme' : 'Responder' }}
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
