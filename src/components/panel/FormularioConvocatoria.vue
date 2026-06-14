<script setup>
import { ref, watch } from 'vue'
import { VolunteerRepository } from '@/infrastructure/repositories/VolunteerRepository'
import { CreateVolunteerOpportunityUseCase } from '@/application/use-cases/volunteer/CreateVolunteerOpportunityUseCase'
import AppSpinner from '@/components/ui/AppSpinner.vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  shelterName: { type: String, default: '' },
  shelterId: { type: String, default: '' },
  shelterLocation: { type: String, default: '' },
})
const emit = defineEmits(['close', 'saved'])

const repo = new VolunteerRepository()
const createUseCase = new CreateVolunteerOpportunityUseCase(repo)

const local = ref({
  title: '',
  description: '',
  helpType: 'paseos',
  date: '',
  requiredProfile: '',
})

const loading = ref(false)
const error = ref('')

const HELP_TYPES = [
  { key: 'paseos', label: 'Paseos' },
  { key: 'limpieza', label: 'Limpieza' },
  { key: 'transporte', label: 'Transporte' },
  { key: 'atencion', label: 'Atención' },
  { key: 'otros', label: 'Otros' },
]

watch(() => props.show, (v) => {
  if (v) {
    error.value = ''
    local.value = {
      title: '',
      description: '',
      helpType: 'paseos',
      date: '',
      requiredProfile: '',
    }
  }
})

async function handleSubmit() {
  error.value = ''
  if (!local.value.title.trim() || !local.value.date) {
    error.value = 'Título y fecha son obligatorios.'
    return
  }
  loading.value = true
  try {
    await createUseCase.execute({
      shelterId: props.shelterId,
      shelterName: props.shelterName,
      shelterLocation: props.shelterLocation,
      ...local.value,
    })
    emit('saved')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function handleClose() {
  emit('close')
}

const RADIO = (val, cur) => [
  'px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer',
  val === cur ? 'bg-olive text-white' : 'bg-muted text-dark hover:bg-muted-hover',
].join(' ')
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="handleClose"
    >
      <div class="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div class="flex items-center justify-between p-6 pb-0">
          <h3 class="text-lg font-bold text-heading">Nueva convocatoria</h3>
          <button @click="handleClose" class="text-dark/50 hover:text-dark">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form class="p-6 flex flex-col gap-4" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Título <span class="text-red-500">*</span></label>
            <input v-model="local.title" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow" placeholder="Ej: Paseos de perros">
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Descripción</label>
            <textarea v-model="local.description" rows="3" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none" placeholder="Describe las actividades que realizarán los voluntarios..." />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Tipo de ayuda <span class="text-red-500">*</span></label>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="ht in HELP_TYPES"
                :key="ht.key"
                type="button"
                :class="RADIO(ht.key, local.helpType)"
                @click="local.helpType = ht.key"
              >
                {{ ht.label }}
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Fecha <span class="text-red-500">*</span></label>
            <input v-model="local.date" type="date" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Perfil requerido</label>
            <input v-model="local.requiredProfile" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow" placeholder="Ej: Mayor de 18 años, disponible 2h por la mañana">
          </div>

          <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

          <div class="flex gap-3 justify-end pt-2">
            <button type="button" class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover" @click="handleClose">
              Cancelar
            </button>
            <button type="submit" :disabled="loading" class="px-4 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60 flex items-center gap-2">
              <AppSpinner v-if="loading" size="sm" />
              Publicar convocatoria
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
