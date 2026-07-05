<script setup>
import { ref, computed, onMounted } from 'vue'
import { GetMyVolunteerApplicationsUseCase } from '@/application/use-cases/volunteer/GetMyVolunteerApplicationsUseCase'
import { getVolunteerStatusClass } from '@/utils/statusStyles'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { useRepositories } from '@/composables/useRepositories'

const props = defineProps({
  userId: { type: String, required: true },
})

const { volunteer: repo } = useRepositories()
const useCase = new GetMyVolunteerApplicationsUseCase(repo)

const applications = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    applications.value = await useCase.execute(props.userId)
  } catch (e) {
    error.value = e.message || 'Error al cargar tus voluntariados.'
  } finally {
    loading.value = false
  }
})

const ITEMS_PER_PAGE = 8
const showAll = ref(false)
const visibleItems = computed(() =>
  showAll.value ? applications.value : applications.value.slice(0, ITEMS_PER_PAGE)
)

const STATUS_STYLES = {
  pendiente: getVolunteerStatusClass('pendiente'),
  aceptada: getVolunteerStatusClass('aceptada'),
  rechazada: getVolunteerStatusClass('rechazada'),
}
</script>

<template>
  <div>
    <h3 class="text-lg font-bold text-heading mb-4">Mis Voluntariados</h3>

    <div v-if="loading" class="flex items-center justify-center py-8">
      <AppSpinner size="md" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
      {{ error }}
    </div>

    <div v-else-if="applications.length === 0" class="bg-white rounded-xl border border-muted p-6 text-center">
      <p class="text-sm text-dark/60">Aún no te has inscrito en ninguna convocatoria.</p>
      <router-link to="/voluntariado" class="inline-block mt-3 text-sm text-olive font-medium hover:opacity-80">
        Explorar convocatorias
      </router-link>
    </div>

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="app in visibleItems"
        :key="app.id"
        class="bg-white rounded-xl border border-muted p-4 flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0">
          <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>

        <div class="flex-1 min-w-0">
          <p class="font-semibold text-heading truncate">{{ app.shelterName }}</p>
          <p class="text-xs text-dark/60">{{ app.helpTypeLabel }} · {{ app.formattedDate }}</p>
        </div>

        <span
          :class="STATUS_STYLES[app.status] || 'bg-gray-100 text-gray-700'"
          class="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
        >
          {{ app.statusLabel }}
        </span>
      </div>

      <div
        v-if="applications.length > ITEMS_PER_PAGE"
        class="text-center mt-4"
      >
        <button
          v-if="!showAll"
          class="text-sm font-semibold text-olive hover:opacity-80 transition-opacity"
          @click="showAll = true"
        >
          Ver m&aacute;s ({{ applications.length - ITEMS_PER_PAGE }} restantes)
        </button>
        <button
          v-else
          class="text-sm font-semibold text-dark/50 hover:text-dark/70 transition-colors"
          @click="showAll = false"
        >
          Mostrar menos
        </button>
      </div>
    </div>
  </div>
</template>
