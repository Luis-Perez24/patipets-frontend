<script setup>
import { ref, computed, onMounted } from 'vue'
import { GetMySponsorshipsUseCase } from '@/application/use-cases/sponsorship/GetMySponsorshipsUseCase'
import { CancelApadrinamientoByPadrinoUseCase } from '@/application/use-cases/sponsorship/CancelApadrinamientoByPadrinoUseCase'
import { getSponsorshipStatusClass } from '@/utils/statusStyles'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import AppEmptyState from '@/components/ui/AppEmptyState.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import { useRepositories } from '@/composables/useRepositories'
import { triggerGlobalRefresh } from '@/utils/events'

const props = defineProps({
  userId: { type: String, required: true },
})

const { sponsorship: repo } = useRepositories()
const useCase = new GetMySponsorshipsUseCase(repo)
const cancelUseCase = new CancelApadrinamientoByPadrinoUseCase(repo)

const sponsorships = ref([])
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
    sponsorships.value = await useCase.execute(props.userId)
  } catch (e) {
    error.value = e.message || 'Error al cargar tus apadrinamientos.'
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
    error.value = e.message || 'Error al cancelar el apadrinamiento.'
  } finally {
    processing.value = false
  }
}

onMounted(load)

const ITEMS_PER_PAGE = 8
const showAll = ref(false)
const visibleItems = computed(() =>
  showAll.value ? sponsorships.value : sponsorships.value.slice(0, ITEMS_PER_PAGE)
)

const STATUS_STYLES = {
  activo: getSponsorshipStatusClass('activo'),
  completado: getSponsorshipStatusClass('completado'),
  cancelado: getSponsorshipStatusClass('cancelado'),
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-bold text-heading">Mis Apadrinamientos</h3>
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
      v-else-if="sponsorships.length === 0"
      title="Sin apadrinamientos"
      description="Aún no apadrinas a ningún peludito. ¡Conviértete en su héroe apoyándolos mensualmente!"
      action-text="Explorar animales"
      action-to="/catalogo"
      icon="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
    />

    <div v-else class="flex flex-col gap-3">
      <div
        v-for="s in visibleItems"
        :key="s.id"
        class="bg-white rounded-xl border border-muted p-4 flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-full bg-olive/20 flex items-center justify-center shrink-0">
          <span class="text-olive font-bold text-sm">{{ s.animalName?.[0] || '?' }}</span>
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

        <button
          v-if="s.status === 'activo'"
          class="shrink-0 bg-red-50 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-md hover:bg-red-100 transition-colors"
          @click="openCancel(s.id)"
        >
          Cancelar
        </button>
      </div>

      <div
        v-if="sponsorships.length > ITEMS_PER_PAGE"
        class="text-center mt-4"
      >
        <button
          v-if="!showAll"
          class="text-sm font-semibold text-olive hover:opacity-80 transition-opacity"
          @click="showAll = true"
        >
          Ver más ({{ sponsorships.length - ITEMS_PER_PAGE }} restantes)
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
      title="Cancelar apadrinamiento"
      message="¿Cancelar tu apadrinamiento? El refugio será notificado."
      confirm-text="Cancelar apadrinamiento"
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
