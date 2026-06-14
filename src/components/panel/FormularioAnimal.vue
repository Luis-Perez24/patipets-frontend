<script setup>
import { ref, watch } from 'vue'
import { AnimalRepository } from '@/infrastructure/repositories/AnimalRepository'
import { CreateAnimalUseCase } from '@/application/use-cases/shelter/CreateAnimalUseCase'
import { UpdateAnimalUseCase } from '@/application/use-cases/shelter/UpdateAnimalUseCase'

const props = defineProps({
  show: { type: Boolean, default: false },
  animal: { type: Object, default: null },
  shelterName: { type: String, default: '' },
  shelterId: { type: String, default: '' },
  location: { type: String, default: '' },
})
const emit = defineEmits(['close', 'saved'])

const repo = new AnimalRepository()
const createUseCase = new CreateAnimalUseCase(repo)
const updateUseCase = new UpdateAnimalUseCase(repo)

const local = ref({
  name: '', species: 'Perro', breed: '', age: '',
  size: 'mediano', health: '', status: 'disponible',
  description: '', story: '', personality: '',
})

const loading = ref(false)
const error = ref('')
const isEdit = ref(false)

watch(() => props.show, (v) => {
  if (v) {
    error.value = ''
    if (props.animal) {
      isEdit.value = true
      local.value = { ...props.animal }
    } else {
      isEdit.value = false
      local.value = {
        name: '', species: 'Perro', breed: '', age: '',
        size: 'mediano', health: '', status: 'disponible',
        description: '', story: '', personality: '',
      }
    }
  }
})

async function handleSubmit() {
  error.value = ''
  if (!local.value.name.trim() || !local.value.breed.trim()) {
    error.value = 'Nombre y raza son obligatorios.'
    return
  }
  loading.value = true
  try {
    const data = {
      ...local.value,
      age: Number(local.value.age) || 0,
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

const RADIO = (val, cur) => [
  'px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer',
  val === cur ? 'bg-olive text-white' : 'bg-[#e5e2df] text-dark hover:bg-[#d6d2ce]',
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
          <h3 class="text-lg font-bold text-[#1c1b1a]">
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
              <input v-model="local.name" class="w-full bg-[#e5e2df] rounded-md px-3 py-2.5 text-sm text-dark outline-none focus:ring-2 focus:ring-olive/40">
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Edad</label>
              <input v-model.number="local.age" type="number" min="0" class="w-full bg-[#e5e2df] rounded-md px-3 py-2.5 text-sm text-dark outline-none focus:ring-2 focus:ring-olive/40">
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Especie <span class="text-red-500">*</span></label>
              <div class="flex gap-1.5">
                <button type="button" :class="RADIO('Perro', local.species)" @click="local.species = 'Perro'">Perro</button>
                <button type="button" :class="RADIO('Gato', local.species)" @click="local.species = 'Gato'">Gato</button>
                <button type="button" :class="RADIO('Otro', local.species)" @click="local.species = 'Otro'">Otro</button>
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Raza <span class="text-red-500">*</span></label>
              <input v-model="local.breed" class="w-full bg-[#e5e2df] rounded-md px-3 py-2.5 text-sm text-dark outline-none focus:ring-2 focus:ring-olive/40">
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Tamaño</label>
              <div class="flex gap-1.5">
                <button type="button" :class="RADIO('pequeño', local.size)" @click="local.size = 'pequeño'">Pequeño</button>
                <button type="button" :class="RADIO('mediano', local.size)" @click="local.size = 'mediano'">Mediano</button>
                <button type="button" :class="RADIO('grande', local.size)" @click="local.size = 'grande'">Grande</button>
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Estado</label>
              <div class="flex gap-1.5">
                <button type="button" :class="RADIO('disponible', local.status)" @click="local.status = 'disponible'">Disponible</button>
                <button type="button" :class="RADIO('en proceso', local.status)" @click="local.status = 'en proceso'">En proceso</button>
                <button type="button" :class="RADIO('adoptado', local.status)" @click="local.status = 'adoptado'">Adoptado</button>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Estado de salud</label>
            <input v-model="local.health" class="w-full bg-[#e5e2df] rounded-md px-3 py-2.5 text-sm text-dark outline-none focus:ring-2 focus:ring-olive/40">
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Descripción</label>
            <textarea v-model="local.description" rows="2" class="w-full bg-[#e5e2df] rounded-md px-3 py-2.5 text-sm text-dark outline-none resize-none focus:ring-2 focus:ring-olive/40" />
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Historia</label>
              <textarea v-model="local.story" rows="3" class="w-full bg-[#e5e2df] rounded-md px-3 py-2.5 text-sm text-dark outline-none resize-none focus:ring-2 focus:ring-olive/40" />
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Personalidad</label>
              <textarea v-model="local.personality" rows="3" class="w-full bg-[#e5e2df] rounded-md px-3 py-2.5 text-sm text-dark outline-none resize-none focus:ring-2 focus:ring-olive/40" />
            </div>
          </div>

          <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

          <div class="flex gap-3 justify-end pt-2">
            <button type="button" class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-[#e5e2df] hover:bg-[#d6d2ce]" @click="handleClose">
              Cancelar
            </button>
            <button type="submit" :disabled="loading" class="px-4 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60 flex items-center gap-2">
              <svg v-if="loading" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              {{ isEdit ? 'Guardar cambios' : 'Agregar animal' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
