<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { getAdoptionStatusClass } from '@/utils/statusStyles'
import { AdoptionRepository } from '@/infrastructure/repositories/AdoptionRepository'
import { GetMyApplicationsUseCase } from '@/application/use-cases/adoption/GetMyApplicationsUseCase'

const auth = useAuthStore()
const repo = new AdoptionRepository()
const useCase = new GetMyApplicationsUseCase(repo)

const applications = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    applications.value = await useCase.execute(auth.user?.id)
  } catch (e) {
    error.value = e.message || 'Error al cargar postulaciones.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <h3 class="text-xl font-bold text-heading mb-5">Mis Postulaciones</h3>

    <div v-if="loading" class="flex items-center justify-center py-8">
      <AppSpinner size="sm" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
      {{ error }}
    </div>

    <div v-else-if="applications.length === 0" class="bg-card-bg rounded-xl p-6 text-center">
      <p class="text-dark/60">Aún no has postulado a ninguna adopción.</p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="app in applications"
        :key="app.id"
        class="bg-card-bg rounded-xl p-4 flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0">
          <span class="text-olive font-bold text-sm">{{ app.animalName[0] }}</span>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-semibold text-heading truncate">
            {{ app.animalName }} · {{ app.shelterName }}
          </p>
          <p class="text-xs text-dark/60">Enviada el {{ app.formattedDate }}</p>
        </div>

        <span
          :class="getAdoptionStatusClass(app.status)"
          class="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
        >
          {{ app.statusLabel }}
        </span>
      </div>
    </div>
  </div>
</template>
