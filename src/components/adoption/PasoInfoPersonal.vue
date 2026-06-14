<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  data: { type: Object, required: true },
})
const emit = defineEmits(['next', 'cancel'])

const local = ref({
  userName: props.data.userName || '',
  email: props.data.email || '',
  phone: props.data.phone || '',
  address: props.data.address || '',
  region: props.data.region || '',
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
  if (!local.value.region) {
    error.value = 'Selecciona una región.'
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
    <h2 class="text-xl font-bold text-heading">Información personal</h2>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-dark">Nombre completo</label>
      <input
        v-model="local.userName"
        type="text"
        readonly
        class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow cursor-not-allowed"
      >
    </div>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-dark">Correo electrónico</label>
      <input
        v-model="local.email"
        type="email"
        readonly
        class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow cursor-not-allowed"
      >
    </div>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-dark">Teléfono <span class="text-red-500">*</span></label>
      <input
        v-model="local.phone"
        type="tel"
        placeholder="+56 9 1234 5678"
        class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
      >
    </div>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-dark">Dirección <span class="text-red-500">*</span></label>
      <input
        v-model="local.address"
        type="text"
        placeholder="Calle, número, comuna"
        class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
      >
    </div>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-dark">Región <span class="text-red-500">*</span></label>
      <div class="relative">
        <select
          v-model="local.region"
          class="w-full appearance-none rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow cursor-pointer"
        >
          <option value="">Selecciona una región</option>
          <option value="Araucanía">Araucanía</option>
          <option value="Metropolitana">Metropolitana</option>
          <option value="Los Ríos">Los Ríos</option>
          <option value="Biobío">Biobío</option>
          <option value="Valparaíso">Valparaíso</option>
        </select>
        <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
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
        Siguiente
      </button>
    </div>
  </form>
</template>
