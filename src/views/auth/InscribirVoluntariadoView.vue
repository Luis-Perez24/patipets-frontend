<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { useAuthStore } from '@/stores/auth'
import { GetVolunteerOpportunitiesUseCase } from '@/application/use-cases/volunteer/GetVolunteerOpportunitiesUseCase'
import { ApplyForVolunteerUseCase } from '@/application/use-cases/volunteer/ApplyForVolunteerUseCase'
import { useRepositories } from '@/composables/useRepositories'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { volunteer: repo } = useRepositories()
const getOppsUseCase = new GetVolunteerOpportunitiesUseCase(repo)
const applyUseCase = new ApplyForVolunteerUseCase(repo)

const opportunity = ref(null)
const loading = ref(true)
const submitting = ref(false)
const error = ref('')

const helpType = ref('')
const availability = ref('')
const message = ref('')

const HELP_TYPES = [
  { key: 'paseos', label: 'Paseos', desc: 'Sacar a pasear a los animales' },
  { key: 'limpiezas', label: 'Limpieza', desc: 'Ayudar con la limpieza y mantención' },
  { key: 'transportes', label: 'Transporte', desc: 'Trasladar animales o insumos' },
  { key: 'atenciones', label: 'Atención', desc: 'Apoyar en jornadas y eventos' },
  { key: 'otros', label: 'Otros', desc: 'Otro tipo de ayuda' },
]

onMounted(async () => {
  try {
    const all = await getOppsUseCase.execute()
    opportunity.value = all.find(o => o.id === route.params.id) || null
    if (opportunity.value) {
      helpType.value = opportunity.value.helpType || ''
    }
    if (!opportunity.value) error.value = 'Convocatoria no encontrada.'
  } catch {
    error.value = 'Error al cargar la información.'
  } finally {
    loading.value = false
  }
})

async function handleSubmit() {
  error.value = ''
  if (!helpType.value) { error.value = 'Selecciona un tipo de ayuda.'; return }
  if (!availability.value.trim()) { error.value = 'Indica tu disponibilidad.'; return }

  submitting.value = true
  try {
    await applyUseCase.execute({
      opportunityId: opportunity.value.id,
      shelterId: opportunity.value.shelterId,
      shelterName: opportunity.value.shelterName,
      userId: auth.user.id,
      userName: auth.user.name,
      helpType: helpType.value,
      availability: availability.value.trim(),
      message: message.value.trim(),
    })
    router.push(`/voluntariado-exitoso?title=${encodeURIComponent(opportunity.value.title)}`)
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}

function handleCancel() {
  router.push('/voluntariado')
}

const URGENCY_STYLES = {
  URGENTE: 'bg-red-100 text-red-700',
  MEDIO: 'bg-amber-100 text-amber-700',
  BAJO: 'bg-blue-100 text-blue-700',
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-3xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <div class="mb-6">
        <router-link to="/voluntariado" class="text-sm text-olive font-medium hover:opacity-80">
          &larr; Volver a convocatorias
        </router-link>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-32">
        <AppSpinner size="lg" />
      </div>

      <div v-else-if="error && !opportunity" class="text-center py-32">
        <p class="text-lg text-dark/60">{{ error }}</p>
      </div>

      <template v-else-if="opportunity">
        <div class="flex items-start justify-between gap-3 mb-2">
          <h1 class="text-2xl font-bold text-heading">{{ opportunity.title }}</h1>
          <span
            class="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full"
            :class="URGENCY_STYLES[opportunity.urgencyLevel] || 'bg-blue-100 text-blue-700'"
          >
            {{ opportunity.urgencyLabel }}
          </span>
        </div>
        <p class="text-sm text-dark/60 mb-8">{{ opportunity.shelterName }} · {{ opportunity.formattedDate }}</p>

        <div v-if="submitting" class="flex items-center justify-center py-16">
          <div class="flex flex-col items-center gap-4">
            <AppSpinner size="lg" />
            <p class="text-dark/70">Enviando postulación...</p>
          </div>
        </div>

        <form v-else class="bg-white rounded-xl border border-muted p-6 md:p-8 flex flex-col gap-6" @submit.prevent="handleSubmit">
          <p class="text-sm text-dark/80 leading-relaxed bg-card-bg rounded-lg p-4">
            {{ opportunity.description }}
          </p>

          <div>
            <label class="text-xs font-semibold text-dark">Tipo de ayuda</label>
            <div class="grid sm:grid-cols-2 gap-2 mt-2">
              <button
                v-for="t in HELP_TYPES"
                :key="t.key"
                type="button"
                :class="[
                  'text-left p-3 rounded-lg border-2 transition-all',
                  helpType === t.key
                    ? 'border-olive bg-olive/5'
                    : 'border-muted hover:border-olive/40',
                ]"
                @click="helpType = t.key"
              >
                <p class="font-semibold text-heading text-sm">{{ t.label }}</p>
                <p class="text-xs text-dark/60">{{ t.desc }}</p>
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Disponibilidad</label>
            <input
              v-model="availability"
              placeholder="Ej: Fines de semana, martes y jueves en la tarde..."
               class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
            >
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Mensaje (opcional)</label>
            <textarea
              v-model="message"
              rows="3"
              placeholder="Cuéntanos por qué te interesa ayudar..."
               class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none"
            />
          </div>

          <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

          <div class="flex gap-3 justify-end pt-2">
            <button type="button" class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover" @click="handleCancel">
              Cancelar
            </button>
            <button type="submit" class="px-6 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90">
              Enviar postulación
            </button>
          </div>
        </form>
      </template>
    </div>
  </main>
</template>
