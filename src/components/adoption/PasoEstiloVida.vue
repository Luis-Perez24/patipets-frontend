<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  data: { type: Object, required: true },
})
const emit = defineEmits(['prev', 'next', 'cancel'])

const local = ref({
  housingType: props.data.housingType || '',
  hasChildren: props.data.hasChildren ?? '',
  childrenAges: props.data.childrenAges || '',
  hasOtherPets: props.data.hasOtherPets ?? '',
  otherPetsDetail: props.data.otherPetsDetail || '',
  hoursAlone: props.data.hoursAlone || '',
  caretaker: props.data.caretaker || '',
})

watch(local, (v) => { emit('update', v) }, { deep: true })

const error = ref('')

const RADIO_CLASS = (val, current) => [
  'px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer',
  val === current ? 'bg-olive text-white' : 'bg-muted text-dark hover:bg-muted-hover',
].join(' ')

function handleNext() {
  if (!local.value.housingType) {
    error.value = 'Selecciona el tipo de vivienda.'
    return
  }
  if (!local.value.caretaker) {
    error.value = 'Indica quién cuidará al animal.'
    return
  }
  error.value = ''
  emit('next', { ...local.value })
}
</script>

<template>
  <form class="flex flex-col gap-5" @submit.prevent="handleNext">
    <h2 class="text-xl font-bold text-heading">Estilo de vida</h2>

    <div>
      <p class="text-sm font-medium text-dark mb-2">Tipo de vivienda <span class="text-red-500">*</span></p>
      <div class="flex flex-wrap gap-2">
        <button type="button" :class="RADIO_CLASS('Departamento sin terraza', local.housingType)" @click="local.housingType = 'Departamento sin terraza'">
          Departamento sin terraza
        </button>
        <button type="button" :class="RADIO_CLASS('Departamento con terraza', local.housingType)" @click="local.housingType = 'Departamento con terraza'">
          Departamento con terraza
        </button>
        <button type="button" :class="RADIO_CLASS('Casa sin patio', local.housingType)" @click="local.housingType = 'Casa sin patio'">
          Casa sin patio
        </button>
        <button type="button" :class="RADIO_CLASS('Casa con patio', local.housingType)" @click="local.housingType = 'Casa con patio'">
          Casa con patio
        </button>
        <button type="button" :class="RADIO_CLASS('Casa con jardín', local.housingType)" @click="local.housingType = 'Casa con jardín'">
          Casa con jardín
        </button>
        <button type="button" :class="RADIO_CLASS('Otro', local.housingType)" @click="local.housingType = 'Otro'">
          Otro
        </button>
      </div>
    </div>

    <div>
      <p class="text-sm font-medium text-dark mb-2">¿Hay niños en casa?</p>
      <div class="flex gap-2">
        <button type="button" :class="RADIO_CLASS('Sí', local.hasChildren)" @click="local.hasChildren = 'Sí'">Sí</button>
        <button type="button" :class="RADIO_CLASS('No', local.hasChildren)" @click="local.hasChildren = 'No'">No</button>
      </div>
      <input
        v-if="local.hasChildren === 'Sí'"
        v-model="local.childrenAges"
        type="text"
        placeholder="Edades de los niños"
        class="mt-2 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
      >
    </div>

    <div>
      <p class="text-sm font-medium text-dark mb-2">¿Tiene otras mascotas?</p>
      <div class="flex gap-2">
        <button type="button" :class="RADIO_CLASS('Sí', local.hasOtherPets)" @click="local.hasOtherPets = 'Sí'">Sí</button>
        <button type="button" :class="RADIO_CLASS('No', local.hasOtherPets)" @click="local.hasOtherPets = 'No'">No</button>
      </div>
      <input
        v-if="local.hasOtherPets === 'Sí'"
        v-model="local.otherPetsDetail"
        type="text"
        placeholder="¿Qué mascotas?"
        class="mt-2 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
      >
    </div>

    <div>
      <p class="text-sm font-medium text-dark mb-2">Horas que el animal pasará solo al día</p>
      <div class="flex gap-2 flex-wrap">
        <button type="button" :class="RADIO_CLASS('menos4', local.hoursAlone)" @click="local.hoursAlone = 'menos4'">
          Menos de 4
        </button>
        <button type="button" :class="RADIO_CLASS('4a8', local.hoursAlone)" @click="local.hoursAlone = '4a8'">
          4 a 8
        </button>
        <button type="button" :class="RADIO_CLASS('mas8', local.hoursAlone)" @click="local.hoursAlone = 'mas8'">
          Más de 8
        </button>
      </div>
    </div>

    <div>
      <p class="text-sm font-medium text-dark mb-2">¿Quién cuidará al animal? <span class="text-red-500">*</span></p>
      <div class="flex gap-2">
        <button type="button" :class="RADIO_CLASS('Yo', local.caretaker)" @click="local.caretaker = 'Yo'">Yo</button>
        <button type="button" :class="RADIO_CLASS('Familia', local.caretaker)" @click="local.caretaker = 'Familia'">Familia</button>
        <button type="button" :class="RADIO_CLASS('Ambos', local.caretaker)" @click="local.caretaker = 'Ambos'">Ambos</button>
      </div>
    </div>

    <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

    <div class="flex gap-3 justify-end pt-2">
      <button
        type="button"
        class="px-5 py-2.5 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover transition-colors"
        @click="emit('prev')"
      >
        Anterior
      </button>
      <button
        type="submit"
        class="px-5 py-2.5 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 transition-opacity"
      >
        Siguiente
      </button>
    </div>
  </form>
</template>
