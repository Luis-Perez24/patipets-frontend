<script setup>
import { ref, onMounted } from 'vue'
import { SponsorshipRepository } from '@/infrastructure/repositories/SponsorshipRepository'
import { GetMySponsorshipsUseCase } from '@/application/use-cases/sponsorship/GetMySponsorshipsUseCase'
import { getSponsorshipStatusClass } from '@/utils/statusStyles'
import AppSpinner from '@/components/ui/AppSpinner.vue'

const props = defineProps({
  userId: { type: String, required: true },
})

const repo = new SponsorshipRepository()
const useCase = new GetMySponsorshipsUseCase(repo)

const sponsorships = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    sponsorships.value = await useCase.execute(props.userId)
  } catch (e) {
    error.value = e.message || 'Error al cargar tus apadrinamientos.'
  } finally {
    loading.value = false
  }
})

const STATUS_STYLES = {
  activo: getSponsorshipStatusClass('activo'),
  completado: getSponsorshipStatusClass('completado'),
  cancelado: getSponsorshipStatusClass('cancelado'),
}
</script>

<template>
  <div>
    <h3 class="text-lg font-bold text-heading mb-4">Mis Apadrinamientos</h3>

    <div v-if="loading" class="flex items-center justify-center py-8">
      <AppSpinner size="md" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
      {{ error }}
    </div>

    <div v-else-if="sponsorships.length === 0" class="bg-white rounded-xl border border-muted p-6 text-center">
      <p class="text-sm text-dark/60">Aún no apadrinas ningún animal.</p>
      <router-link to="/catalogo" class="inline-block mt-3 text-sm text-olive font-medium hover:opacity-80">
        Explorar animales
      </router-link>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="s in sponsorships"
        :key="s.id"
        class="bg-white rounded-xl border border-muted p-4 flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0">
          <span class="text-olive font-bold text-sm">{{ s.animalName[0] }}</span>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-semibold text-heading truncate">{{ s.animalName }}</p>
          <p class="text-xs text-dark/60">
            {{ s.shelterName }} · {{ s.supportTypeLabel }} · {{ s.formattedDate }}
          </p>
        </div>

        <span
          :class="STATUS_STYLES[s.status] || 'bg-gray-100 text-gray-700'"
          class="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
        >
          {{ s.statusLabel }}
        </span>
      </div>
    </div>
  </div>
</template>
