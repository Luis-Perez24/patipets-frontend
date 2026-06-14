<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { AdoptionRepository } from '@/infrastructure/repositories/AdoptionRepository'
import { GetMyApplicationsUseCase } from '@/application/use-cases/adoption/GetMyApplicationsUseCase'

const auth = useAuthStore()
const repo = new AdoptionRepository()
const useCase = new GetMyApplicationsUseCase(repo)

const applications = ref([])
const loading = ref(true)

const STATUS_STYLES = {
  pendiente: 'bg-amber-100 text-amber-800',
  en_revision: 'bg-blue-100 text-blue-800',
  aprobada: 'bg-green-100 text-green-800',
  rechazada: 'bg-red-100 text-red-800',
}

onMounted(async () => {
  try {
    applications.value = await useCase.execute(auth.user?.id)
  } catch {
    // silencio
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <h3 class="text-xl font-bold text-[#1c1b1a] mb-5">Mis Postulaciones</h3>

    <div v-if="loading" class="flex items-center justify-center py-8">
      <div class="w-6 h-6 border-3 border-olive/30 border-t-olive rounded-full animate-spin" />
    </div>

    <div v-else-if="applications.length === 0" class="bg-[#f7f3f0] rounded-xl p-6 text-center">
      <p class="text-dark/60">Aún no has postulado a ninguna adopción.</p>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="app in applications"
        :key="app.id"
        class="bg-[#f7f3f0] rounded-xl p-4 flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0">
          <span class="text-olive font-bold text-sm">{{ app.animalName[0] }}</span>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-semibold text-[#1c1b1a] truncate">
            {{ app.animalName }} · {{ app.shelterName }}
          </p>
          <p class="text-xs text-dark/60">Enviada el {{ app.formattedDate }}</p>
        </div>

        <span
          :class="STATUS_STYLES[app.status]"
          class="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
        >
          {{ app.statusLabel }}
        </span>
      </div>
    </div>
  </div>
</template>
