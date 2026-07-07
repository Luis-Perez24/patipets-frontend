<script setup>
import { ref, computed, onMounted } from 'vue'
import { GetMyVolunteerApplicationsUseCase } from '@/application/use-cases/volunteer/GetMyVolunteerApplicationsUseCase'
import { CancelInscripcionByVolunteerUseCase } from '@/application/use-cases/volunteer/CancelInscripcionByVolunteerUseCase'
import { getVolunteerStatusClass } from '@/utils/statusStyles'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import AppEmptyState from '@/components/ui/AppEmptyState.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import { useRepositories } from '@/composables/useRepositories'
import { triggerGlobalRefresh } from '@/utils/events'

const props = defineProps({
  userId: { type: String, required: true },
})

const { volunteer: repo } = useRepositories()
const useCase = new GetMyVolunteerApplicationsUseCase(repo)
const cancelUseCase = new CancelInscripcionByVolunteerUseCase(repo)

const applications = ref([])
const loading = ref(true)
const error = ref('')
const showConfirm = ref(false)
const targetId = ref(null)
const motivo = ref('')
const processing = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  try {
    applications.value = await useCase.execute(props.userId)
  } catch (e) {
    error.value = e.message || 'Error al cargar tus voluntariados.'
  } finally {
    loading.value = false
  }
}

function openCancel(id) {
  targetId.value = id
  motivo.value = ''
  showConfirm.value = true
}

function closeCancel() {
  showConfirm.value = false
  targetId.value = null
  motivo.value = ''
  error.value = ''
}

async function handleCancel() {
  if (!targetId.value) return
  processing.value = true
  error.value = ''
  try {
    await cancelUseCase.execute(targetId.value, motivo.value.trim() || null)
    showConfirm.value = false
    targetId.value = null
    motivo.value = ''
    await load()
    triggerGlobalRefresh()
  } catch (e) {
    error.value = e.message || 'Error al cancelar la inscripción.'
  } finally {
    processing.value = false
  }
}

onMounted(load)

const ITEMS_PER_PAGE = 8
const showAll = ref(false)
const visibleItems = computed(() =>
  showAll.value ? applications.value : applications.value.slice(0, ITEMS_PER_PAGE)
)

const STATUS_STYLES = {
  activa: getVolunteerStatusClass('activa'),
  aceptada: getVolunteerStatusClass('aceptada'),
  rechazada: getVolunteerStatusClass('rechazada'),
  cancelada: getVolunteerStatusClass('cancelada'),
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-bold text-heading">Mis Voluntariados</h3>
      <button
        class="text-sm text-olive font-medium hover:underline"
        @click="load"
      >
        Actualizar
      </button>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-8">
      <AppSpinner size="md" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
      {{ error }}
    </div>

    <AppEmptyState
      v-else-if="applications.length === 0"
      title="Sin convocatorias"
      description="Aún no te has inscrito en ninguna convocatoria. Los refugios siempre necesitan ayuda de personas como tú."
      action-text="Explorar convocatorias"
      action-to="/voluntariado"
      icon="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656-.126-1.283-.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
    />

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="app in visibleItems"
        :key="app.id"
        class="bg-white rounded-xl border border-muted p-4 flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0">
          <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656-.126-1.283-.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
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

        <button
          v-if="app.status === 'activa'"
          class="shrink-0 bg-red-50 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-100 transition-colors"
          @click="openCancel(app.id)"
        >
          Cancelar
        </button>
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
          Ver más ({{ applications.length - ITEMS_PER_PAGE }} restantes)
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

    <ConfirmModal
      :show="showConfirm"
      title="Cancelar inscripción"
      message="¿Cancelar tu inscripción a esta convocatoria? El refugio será notificado."
      confirm-text="Cancelar inscripción"
      :danger="true"
      :loading="processing"
      :error="error"
      @confirm="handleCancel"
      @cancel="closeCancel"
    >
      <div>
        <label class="text-xs font-semibold text-dark">Motivo (opcional)</label>
        <textarea
          v-model="motivo"
          rows="3"
          maxlength="500"
          class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none"
          placeholder="Indica el motivo de la cancelación"
        />
      </div>
    </ConfirmModal>
  </div>
</template>
