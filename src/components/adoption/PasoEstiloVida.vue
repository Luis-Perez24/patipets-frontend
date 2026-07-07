<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  data: { type: Object, required: true },
})
const emit = defineEmits(['update', 'prev', 'next'])

const local = ref({
  nivelActividad: props.data.nivelActividad || 'MODERADO',
  hoursAlone: props.data.hoursAlone || '',
  caretaker: props.data.caretaker || '',
  descripcionEspacio: props.data.descripcionEspacio || '',
  hasChildren: props.data.hasChildren ?? '',
  childrenAges: props.data.childrenAges || '',
  hasOtherPets: props.data.hasOtherPets ?? '',
  otherPetsDetail: props.data.otherPetsDetail || '',
})

watch(local, (v) => { emit('update', v) }, { deep: true })

const error = ref('')

function handleNext() {
  if (!local.value.hoursAlone || Number(local.value.hoursAlone) < 0) {
    error.value = 'Indica cuántas horas pasará solo/a el animal.'
    return
  }
  if (!local.value.caretaker.trim()) {
    error.value = 'Cuéntanos quién cuidará al animal durante tus vacaciones.'
    return
  }
  if (!local.value.hasChildren) {
    error.value = 'Indica si viven niños en el hogar.'
    return
  }
  if (!local.value.hasOtherPets) {
    error.value = 'Indica si tienes otras mascotas actualmente.'
    return
  }
  error.value = ''
  emit('next', { ...local.value })
}
</script>

<template>
  <form class="flex flex-col gap-6" @submit.prevent="handleNext">
    <div>
      <h2 class="text-xl font-bold text-heading">Hogar y Estilo de Vida</h2>
      <p class="text-sm text-dark/60 mt-1">Paso 2 de 3: Cuéntanos sobre el entorno donde vivirá tu nuevo compañero.</p>
    </div>

    <div class="bg-cream/60 rounded-xl p-5 flex flex-col gap-4">
      <h3 class="text-sm font-bold text-heading">Estilo de Vida</h3>
      <div class="grid sm:grid-cols-2 gap-5">
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-dark">Nivel de Actividad Diario</label>
          <select
            v-model="local.nivelActividad"
            class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow cursor-pointer"
          >
            <option value="BAJO">Bajo (poco activo)</option>
            <option value="MODERADO">Moderado (1-2 horas activas)</option>
            <option value="ALTO">Alto (varias horas activas)</option>
          </select>
        </div>

        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-dark">Horas que pasará solo/a <span class="text-red-500">*</span></label>
          <input
            v-model="local.hoursAlone"
            type="number"
            min="0"
            placeholder="Ej: 6"
            class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
          >
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium text-dark">¿Quién cuidará de la mascota durante tus vacaciones? <span class="text-red-500">*</span></label>
        <select
          v-model="local.caretaker"
          class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow cursor-pointer"
        >
          <option value="">Selecciona una opción</option>
          <option value="FAMILIAR">Un familiar</option>
          <option value="AMIGO">Un amigo/a</option>
          <option value="GUARDERIA">Guardería de mascotas</option>
          <option value="OTRO">Otro</option>
        </select>
      </div>
    </div>

    <div v-if="data.hasOutdoorSpace === 'Sí'" class="bg-cream/60 rounded-xl p-5 flex flex-col gap-4">
      <h3 class="text-sm font-bold text-heading">Vivienda y Entorno</h3>
      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium text-dark">Descripción del espacio exterior</label>
        <textarea
          v-model="local.descripcionEspacio"
          rows="2"
          placeholder="Tamaño del patio, altura de cierres perimetrales..."
          class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none"
        />
      </div>
    </div>

    <div class="bg-cream/60 rounded-xl p-5 flex flex-col gap-4">
      <h3 class="text-sm font-bold text-heading">Composición Familiar</h3>
      <div class="grid sm:grid-cols-2 gap-5">
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-dark">¿Viven niños en el hogar? <span class="text-red-500">*</span></label>
          <select
            v-model="local.hasChildren"
            class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow cursor-pointer"
          >
            <option value="">Selecciona una opción</option>
            <option value="No">No hay niños</option>
            <option value="Sí">Sí, hay niños</option>
          </select>
          <input
            v-if="local.hasChildren === 'Sí'"
            v-model="local.childrenAges"
            type="text"
            placeholder="Edades de los niños"
            class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
          >
        </div>

        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-dark">¿Tienes otras mascotas actualmente? <span class="text-red-500">*</span></label>
          <select
            v-model="local.hasOtherPets"
            class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow cursor-pointer"
          >
            <option value="">Selecciona una opción</option>
            <option value="No">No</option>
            <option value="Sí">Sí</option>
          </select>
          <input
            v-if="local.hasOtherPets === 'Sí'"
            v-model="local.otherPetsDetail"
            type="text"
            placeholder="Ej: 1 gato, 2 perros"
            class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
          >
        </div>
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
        Siguiente Paso
      </button>
    </div>
  </form>
</template>
