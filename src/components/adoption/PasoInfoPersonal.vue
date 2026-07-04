<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  data: { type: Object, required: true },
})
const emit = defineEmits(['update', 'next', 'cancel'])

const local = ref({
  userName: props.data.userName || '',
  email: props.data.email || '',
  phone: props.data.phone || '',
  address: props.data.address || '',
  housingType: props.data.housingType || '',
  hasOutdoorSpace: props.data.hasOutdoorSpace || '',
})

watch(local, (v) => { emit('update', v) }, { deep: true })

const error = ref('')

function handleNext() {
  if (!local.value.phone || local.value.phone.trim().length < 8) {
    error.value = 'Ingresa un teléfono válido (mínimo 8 caracteres).'
    return
  }
  if (!local.value.address.trim()) {
    error.value = 'Ingresa tu dirección.'
    return
  }
  if (!local.value.housingType) {
    error.value = 'Selecciona el tipo de vivienda.'
    return
  }
  if (!local.value.hasOutdoorSpace) {
    error.value = 'Indica si cuentas con patio o terraza cerrada.'
    return
  }
  error.value = ''
  emit('next', { ...local.value })
}

function handleCancel() {
  emit('cancel')
}
</script>

<template>
  <form class="flex flex-col gap-5" @submit.prevent="handleNext">
    <div>
      <h2 class="text-xl font-bold text-heading">Información Personal</h2>
      <p class="text-sm text-dark/60 mt-1">Comencemos con tus datos de contacto para iniciar el proceso de adopción en Chile.</p>
    </div>

    <div class="grid sm:grid-cols-2 gap-5">
      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium text-dark">Nombre Completo</label>
        <input
          v-model="local.userName"
          type="text"
          readonly
          class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow cursor-not-allowed"
        >
      </div>

      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium text-dark">Teléfono de Contacto <span class="text-red-500">*</span></label>
        <input
          v-model="local.phone"
          type="tel"
          placeholder="+56 9 1234 5678"
          class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
        >
      </div>
    </div>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-dark">Dirección en Chile <span class="text-red-500">*</span></label>
      <input
        v-model="local.address"
        type="text"
        placeholder="Calle, Número, Depto, Comuna"
        class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
      >
    </div>

    <div class="grid sm:grid-cols-2 gap-5">
      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium text-dark">Tipo de Vivienda</label>
        <div class="flex gap-3">
          <label class="flex items-center gap-2 text-sm text-dark cursor-pointer">
            <input v-model="local.housingType" type="radio" value="Departamento" class="accent-olive">
            Departamento
          </label>
          <label class="flex items-center gap-2 text-sm text-dark cursor-pointer">
            <input v-model="local.housingType" type="radio" value="Casa" class="accent-olive">
            Casa
          </label>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium text-dark">¿Cuenta con patio o terraza cerrada?</label>
        <div class="flex gap-3">
          <label class="flex items-center gap-2 text-sm text-dark cursor-pointer">
            <input v-model="local.hasOutdoorSpace" type="radio" value="Sí" class="accent-olive">
            Sí, totalmente
          </label>
          <label class="flex items-center gap-2 text-sm text-dark cursor-pointer">
            <input v-model="local.hasOutdoorSpace" type="radio" value="No" class="accent-olive">
            No cuenta
          </label>
        </div>
      </div>
    </div>

    <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

    <div class="flex gap-3 justify-end pt-2">
      <button
        type="button"
        class="px-5 py-2.5 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover transition-colors"
        @click="handleCancel"
      >
        Cancelar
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
