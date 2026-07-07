<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { CreateAnimalUseCase } from '@/application/use-cases/shelter/CreateAnimalUseCase'
import { UpdateAnimalUseCase } from '@/application/use-cases/shelter/UpdateAnimalUseCase'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import AppImageUploader from '@/components/ui/AppImageUploader.vue'
import { useRepositories } from '@/composables/useRepositories'
import { radioClass } from '@/utils/tabHelper'

const props = defineProps({
  show: { type: Boolean, default: false },
  animal: { type: Object, default: null },
  shelterName: { type: String, default: '' },
  shelterId: { type: String, default: '' },
  location: { type: String, default: '' },
})
const emit = defineEmits(['close', 'saved'])

const { animal: repo } = useRepositories()
const createUseCase = new CreateAnimalUseCase(repo)
const updateUseCase = new UpdateAnimalUseCase(repo)

const local = ref({
  name: '', species: 'Perro', breed: '', age: '',
  size: 'mediano', health: [], status: 'disponible',
  story: '', personality: [], sexo: 'Macho', peso: '',
  photos: [],
})

const healthOptions = [
  'Vacunado', 'No vacunado', 'Castrado', 'No castrado',
  'Con microchip', 'Sin microchip', 'Sin alergias',
  'Alergias estacionales leves'
]

const personalityOptions = [
  'Juguetón', 'Tranquilo', 'Tímido', 'Sociable',
  'Protector', 'Independiente', 'Cariñoso', 'Activo'
]

const loading = ref(false)
const error = ref('')
const isEdit = ref(false)
const touched = ref({})

watch(() => props.show, (v) => {
  if (v) {
    error.value = ''
    touched.value = {}
    if (props.animal) {
      isEdit.value = true
      local.value = { ...props.animal }
    } else {
      isEdit.value = false
      local.value = {
        name: '', species: 'Perro', breed: '', age: '',
        size: 'mediano', health: [], status: 'disponible',
        story: '', personality: [], sexo: 'Macho', peso: '',
        photos: [],
      }
    }
  }
})

let objectUrls = []

function revokeObjectUrls() {
  objectUrls.forEach(u => URL.revokeObjectURL(u))
  objectUrls = []
}

const photoPreviews = computed(() => (local.value.photos || []).map(
  p => {
    if (typeof p === 'string') return p
    const url = URL.createObjectURL(p)
    objectUrls.push(url)
    return url
  }
))

onBeforeUnmount(revokeObjectUrls)

const ageNum = computed(() => {
  if (local.value.age === '' || local.value.age === null || local.value.age === undefined) return null
  return Number(local.value.age)
})

const fieldErrors = computed(() => {
  const e = {}
  if (touched.value.name && !local.value.name.trim()) e.name = 'El nombre es obligatorio.'
  if (touched.value.breed && !local.value.breed.trim()) e.breed = 'La raza es obligatoria.'
  if (touched.value.age && local.value.age !== '' && (ageNum.value === null || isNaN(ageNum.value) || ageNum.value < 0)) {
    e.age = 'La edad debe ser un número válido (>= 0).'
  }
  if (local.value.photos && local.value.photos.length > 5) {
    e.photos = 'Máximo 5 fotos por animal.'
  }
  return e
})

const isFormValid = computed(() => {
  return local.value.name.trim() && local.value.breed.trim() &&
    (local.value.age === '' || (ageNum.value !== null && !isNaN(ageNum.value) && ageNum.value >= 0)) &&
    (!local.value.photos || local.value.photos.length <= 5)
})

function markTouched(field) {
  touched.value[field] = true
}

function handleImageUploaded(file) {
  error.value = ''
  if (!local.value.photos) local.value.photos = []
  if (local.value.photos.length >= 5) {
    error.value = 'Máximo 5 fotos por animal.'
    return
  }
  local.value.photos.push(file)
}

function handleImageRemoved(previewUrl) {
  const idx = photoPreviews.value.indexOf(previewUrl)
  if (idx === -1) return
  local.value.photos = local.value.photos.filter((_, i) => i !== idx)
}

async function handleSubmit() {
  error.value = ''
  touched.value = { name: true, breed: true, age: true }
  if (!isFormValid.value) return
  loading.value = true
  try {
    const data = {
      ...local.value,
      age: ageNum.value || 0,
      shelterName: props.shelterName,
      shelterId: props.shelterId,
      location: props.location,
    }
    if (isEdit.value) {
      await updateUseCase.execute(props.animal.id, data)
    } else {
      await createUseCase.execute(data)
    }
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
          <h3 class="text-lg font-bold text-heading">
            {{ isEdit ? 'Editar animal' : 'Agregar animal' }}
          </h3>
          <button @click="handleClose" class="text-dark/50 hover:text-dark">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form class="p-6 flex flex-col gap-4" @submit.prevent="handleSubmit">
          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Nombre <span class="text-red-500">*</span></label>
              <input
                v-model="local.name"
                :class="['w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow', fieldErrors.name ? 'border-red-400' : 'border-muted']"
                @blur="markTouched('name')"
              >
              <p v-if="fieldErrors.name" class="text-xs text-red-600">{{ fieldErrors.name }}</p>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Edad</label>
              <input
                v-model.number="local.age"
                type="number"
                min="0"
                :class="['w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow', fieldErrors.age ? 'border-red-400' : 'border-muted']"
                @blur="markTouched('age')"
              >
              <p v-if="fieldErrors.age" class="text-xs text-red-600">{{ fieldErrors.age }}</p>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Especie <span class="text-red-500">*</span></label>
              <div class="flex gap-1.5">
                <button type="button" :class="radioClass('Perro', local.species)" @click="local.species = 'Perro'">Perro</button>
                <button type="button" :class="radioClass('Gato', local.species)" @click="local.species = 'Gato'">Gato</button>
                <button type="button" :class="radioClass('Otro', local.species)" @click="local.species = 'Otro'">Otro</button>
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Raza <span class="text-red-500">*</span></label>
              <input
                v-model="local.breed"
                :class="['w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow', fieldErrors.breed ? 'border-red-400' : 'border-muted']"
                @blur="markTouched('breed')"
              >
              <p v-if="fieldErrors.breed" class="text-xs text-red-600">{{ fieldErrors.breed }}</p>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Tamaño</label>
              <div class="flex gap-1.5">
                <button type="button" :class="radioClass('pequeño', local.size)" @click="local.size = 'pequeño'">Pequeño</button>
                <button type="button" :class="radioClass('mediano', local.size)" @click="local.size = 'mediano'">Mediano</button>
                <button type="button" :class="radioClass('grande', local.size)" @click="local.size = 'grande'">Grande</button>
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Estado</label>
              <div class="flex gap-1.5">
                <button type="button" :class="radioClass('disponible', local.status)" @click="local.status = 'disponible'">Disponible</button>
                <button type="button" :class="radioClass('en proceso', local.status)" @click="local.status = 'en proceso'">En proceso</button>
                <button type="button" :class="radioClass('adoptado', local.status)" @click="local.status = 'adoptado'">Adoptado</button>
              </div>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Sexo</label>
              <div class="flex gap-1.5">
                <button type="button" :class="radioClass('Macho', local.sexo)" @click="local.sexo = 'Macho'">Macho</button>
                <button type="button" :class="radioClass('Hembra', local.sexo)" @click="local.sexo = 'Hembra'">Hembra</button>
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Peso (kg)</label>
              <input
                v-model.number="local.peso"
                type="number"
                step="0.1"
                min="0"
                class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
              >
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <label class="text-xs font-semibold text-dark">Estado de salud</label>
            <div class="flex flex-wrap gap-2">
              <label v-for="option in healthOptions" :key="option" class="cursor-pointer group">
                <input type="checkbox" v-model="local.health" :value="option" class="sr-only peer">
                <div class="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border border-black/10 bg-white text-dark/70 peer-checked:bg-olive peer-checked:text-white peer-checked:border-olive peer-checked:shadow-sm group-hover:border-olive/30 group-hover:bg-olive/5 flex items-center gap-1.5">
                  <svg class="w-4 h-4 hidden peer-checked:block" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
                  <span>{{ option }}</span>
                </div>
              </label>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-5">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Historia</label>
              <textarea v-model="local.story" rows="4" class="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none" />
            </div>
            <div class="flex flex-col gap-2">
              <label class="text-xs font-semibold text-dark">Personalidad</label>
              <div class="flex flex-wrap gap-2 overflow-y-auto max-h-32 hide-scrollbar pb-2">
                <label v-for="option in personalityOptions" :key="option" class="cursor-pointer group">
                  <input type="checkbox" v-model="local.personality" :value="option" class="sr-only peer">
                  <div class="px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 border border-black/10 bg-white text-dark/70 peer-checked:bg-olive peer-checked:text-white peer-checked:border-olive peer-checked:shadow-sm group-hover:border-olive/30 group-hover:bg-olive/5 flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 hidden peer-checked:block" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
                    <span>{{ option }}</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Fotos <span class="text-dark/40 font-normal">(máx 5)</span></label>
            <AppImageUploader
              :images="photoPreviews"
              @uploaded="handleImageUploaded"
              @removed="handleImageRemoved"
            />
            <p v-if="fieldErrors.photos" class="text-xs text-red-600">{{ fieldErrors.photos }}</p>
          </div>

          <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

          <div class="flex gap-3 justify-end pt-2">
            <button type="button" class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover" @click="handleClose">
              Cancelar
            </button>
            <button type="submit" :disabled="loading || !isFormValid" class="px-4 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2">
              <AppSpinner v-if="loading" size="sm" />
              {{ isEdit ? 'Guardar cambios' : 'Agregar animal' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
