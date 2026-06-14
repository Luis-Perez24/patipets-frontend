<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { AnimalRepository } from '@/infrastructure/repositories/AnimalRepository'
import { GetAnimalDetailUseCase } from '@/application/use-cases/catalog/GetAnimalDetailUseCase'
import { SponsorshipRepository } from '@/infrastructure/repositories/SponsorshipRepository'
import { ApplyForSponsorshipUseCase } from '@/application/use-cases/sponsorship/ApplyForSponsorshipUseCase'
import AnimalSidebarCard from '@/components/adoption/AnimalSidebarCard.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const animalRepo = new AnimalRepository()
const detailUseCase = new GetAnimalDetailUseCase(animalRepo)
const sponsorshipRepo = new SponsorshipRepository()
const applyUseCase = new ApplyForSponsorshipUseCase(sponsorshipRepo)

const animal = ref(null)
const loading = ref(true)
const submitting = ref(false)
const error = ref('')

const supportType = ref('')
const commitment = ref('')
const accepted = ref(false)

const SUPPORT_TYPES = [
  { key: 'visitas', label: 'Visitas', desc: 'Visitar al animal periódicamente' },
  { key: 'insumos', label: 'Insumos', desc: 'Aportar alimento, medicinas o accesorios' },
  { key: 'paseos', label: 'Paseos', desc: 'Sacar al animal a pasear' },
  { key: 'otro', label: 'Otro', desc: 'Otro tipo de apoyo' },
]

onMounted(async () => {
  try {
    animal.value = await detailUseCase.execute(route.params.id)
    if (!animal.value) error.value = 'Animal no encontrado.'
  } catch {
    error.value = 'Error al cargar la información.'
  } finally {
    loading.value = false
  }
})

async function handleSubmit() {
  error.value = ''
  if (!supportType.value) { error.value = 'Selecciona un tipo de apoyo.'; return }
  if (!commitment.value.trim()) { error.value = 'Describe tu compromiso.'; return }
  if (!accepted.value) { error.value = 'Debes aceptar los términos.'; return }

  submitting.value = true
  try {
    await applyUseCase.execute({
      animalId: animal.value.id,
      animalName: animal.value.name,
      shelterId: animal.value.shelterId,
      shelterName: animal.value.shelterName,
      userId: auth.user.id,
      userName: auth.user.name,
      supportType: supportType.value,
      commitment: commitment.value.trim(),
      accepted: accepted.value,
    })
    router.push(`/apadrinamiento-exitoso?animal=${encodeURIComponent(animal.value.name)}`)
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}

function handleCancel() {
  router.push(`/animal/${route.params.id}`)
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-7xl mx-auto px-4 md:px-8 py-8 lg:py-10">
      <div v-if="loading" class="flex items-center justify-center py-32">
        <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
      </div>

      <div v-else-if="error && !animal" class="text-center py-32">
        <p class="text-lg text-dark/60">{{ error }}</p>
      </div>

      <template v-else-if="animal">
        <div class="mb-6">
          <router-link :to="`/animal/${animal.id}`" class="text-sm text-olive font-medium hover:opacity-80">
            &larr; Volver a {{ animal.name }}
          </router-link>
        </div>

        <h1 class="text-2xl font-bold text-heading mb-8">Apadrinar a {{ animal.name }}</h1>

        <div v-if="submitting" class="flex items-center justify-center py-16">
          <div class="flex flex-col items-center gap-4">
            <div class="w-10 h-10 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
            <p class="text-dark/70">Enviando solicitud...</p>
          </div>
        </div>

        <template v-else>
          <div class="grid lg:grid-cols-3 gap-8 items-start">
            <div class="lg:col-span-2 bg-white rounded-xl border border-muted p-6 md:p-8 flex flex-col gap-6">
              <div>
                <h2 class="text-lg font-bold text-heading mb-4">Tipo de apoyo</h2>
                <div class="grid sm:grid-cols-2 gap-3">
                  <button
                    v-for="t in SUPPORT_TYPES"
                    :key="t.key"
                    type="button"
                    :class="[
                      'text-left p-4 rounded-xl border-2 transition-all',
                      supportType === t.key
                        ? 'border-olive bg-olive/5'
                        : 'border-muted hover:border-olive/40',
                    ]"
                    @click="supportType = t.key"
                  >
                    <p class="font-semibold text-heading text-sm">{{ t.label }}</p>
                    <p class="text-xs text-dark/60 mt-0.5">{{ t.desc }}</p>
                  </button>
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-semibold text-dark">Describe tu compromiso</label>
                <textarea
                  v-model="commitment"
                  rows="4"
                  placeholder="Ej: Me comprometo a visitar a Luna una vez por semana y llevarle alimento..."
                  class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none"
                />
              </div>

              <label class="flex items-start gap-3 cursor-pointer">
                <input v-model="accepted" type="checkbox" class="mt-0.5 w-5 h-5 border border-border-subtle rounded text-olive accent-olive shrink-0">
                <span class="text-sm text-dark leading-relaxed">
                  Confirmo mi compromiso de apoyo periódico y acepto que el refugio se comunique conmigo para coordinar.
                </span>
              </label>

              <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

              <div class="flex gap-3 justify-end pt-2">
                <button
                  class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover"
                  @click="handleCancel"
                >
                  Cancelar
                </button>
                <button
                  :disabled="submitting"
                  class="px-6 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60"
                  @click="handleSubmit"
                >
                  Confirmar apadrinamiento
                </button>
              </div>
            </div>

            <div class="lg:col-span-1">
              <AnimalSidebarCard :animal="animal" />
            </div>
          </div>
        </template>
      </template>
    </div>
  </main>
</template>
