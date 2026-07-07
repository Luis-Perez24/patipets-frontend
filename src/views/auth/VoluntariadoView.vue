<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { GetVolunteerOpportunitiesUseCase } from '@/application/use-cases/volunteer/GetVolunteerOpportunitiesUseCase'
import { ApplyForVolunteerUseCase } from '@/application/use-cases/volunteer/ApplyForVolunteerUseCase'
import { useRepositories } from '@/composables/useRepositories'
import { useAuthStore } from '@/stores/auth'
import AppSpinner from '@/components/ui/AppSpinner.vue'

const router = useRouter()
const auth = useAuthStore()
const { volunteer: repo } = useRepositories()
const useCase = new GetVolunteerOpportunitiesUseCase(repo)
const applyUseCase = new ApplyForVolunteerUseCase(repo)

const opportunities = ref([])
const loading = ref(true)
const error = ref('')
const signupError = ref('')
const pendingId = ref(null)

onMounted(async () => {
  try {
    opportunities.value = await useCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar alertas.'
  } finally {
    loading.value = false
  }
})



async function goToInscribirse(opp) {
  signupError.value = ''
  pendingId.value = opp.id
  try {
    await applyUseCase.execute({
      opportunityId: opp.id,
      userId: auth.user.id,
    })
    router.push(`/voluntariado-exitoso?title=${encodeURIComponent(opp.title)}`)
  } catch (e) {
    signupError.value = e.message || 'Error al inscribirse.'
  } finally {
    pendingId.value = null
  }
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

      <div v-if="signupError" class="mb-6 bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
        {{ signupError }}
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
          class="bg-white rounded-3xl border border-black/5 p-6 flex flex-col gap-5 hover:shadow-lg transition-all hover:-translate-y-1 shadow-sm"
        >
          <div>
            <div class="flex items-start justify-between gap-4">
              <div class="w-12 h-12 rounded-full bg-olive/10 text-olive flex items-center justify-center shrink-0 mb-3">
                <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>
              </div>
            </div>
            <h3 class="font-extrabold text-heading text-lg leading-tight">{{ opp.title }}</h3>
            <p class="text-sm font-bold text-olive mt-1.5 flex items-center gap-1.5">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              {{ opp.shelterName }}
            </p>
          </div>

          <p class="text-sm font-medium text-dark/70 leading-relaxed line-clamp-3 flex-1">{{ opp.description }}</p>

          <div class="flex flex-wrap gap-2 pt-2 border-t border-black/5">
            <span v-if="opp.helpTypeLabel" class="bg-cream text-dark/70 text-xs font-bold px-3 py-1.5 rounded-full border border-black/5">
              {{ opp.helpTypeLabel }}
            </span>
            <span class="bg-olive/10 text-olive text-xs font-bold px-3 py-1.5 rounded-full">
              {{ opp.formattedDate }}
            </span>
          </div>

          <p v-if="opp.requiredProfile" class="text-xs font-medium text-dark/50">{{ opp.requiredProfile }}</p>

          <button
            class="mt-2 w-full bg-olive text-white text-sm font-bold rounded-xl py-3 hover:bg-olive/90 transition-all shadow-md shadow-olive/20 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:shadow-none flex justify-center items-center gap-2"
            :disabled="pendingId === opp.id"
            @click="goToInscribirse(opp)"
          >
            <AppSpinner v-if="pendingId === opp.id" size="sm" class="text-white" />
            {{ pendingId === opp.id ? 'Inscribiendo...' : 'Inscribirme como voluntario' }}
          </button>
        </div>
      </div>
    </div>
  </main>
</template>
