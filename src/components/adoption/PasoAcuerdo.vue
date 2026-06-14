<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  data: { type: Object, required: true },
})
const emit = defineEmits(['prev', 'submit', 'cancel'])
const commit = ref({
  agreements: props.data.agreements || [],
  accepted: props.data.accepted || false,
  signature: props.data.signature || '',
})

watch(commit, (v) => { emit('update', v) }, { deep: true })

const AGREEMENTS = [
  { key: 'alimentacion', text: 'Proveer alimentación adecuada y agua fresca todos los días' },
  { key: 'veterinaria', text: 'Proporcionar atención veterinaria regular y vacunas al día' },
  { key: 'no_abandono', text: 'No abandonar ni maltratar al animal bajo ninguna circunstancia' },
  { key: 'ambiente_seguro', text: 'Mantener al animal en un ambiente seguro y limpio' },
  { key: 'seguimiento', text: 'Permitir visitas de seguimiento por parte del refugio' },
  { key: 'devolucion', text: 'Devolver el animal al refugio si no puedo mantenerlo' },
]

const error = ref('')

function toggleAgreement(key) {
  const arr = [...commit.value.agreements]
  const idx = arr.indexOf(key)
  if (idx >= 0) arr.splice(idx, 1)
  else arr.push(key)
  commit.value.agreements = arr
}

function handleSubmit() {
  if (commit.value.agreements.length < AGREEMENTS.length) {
    error.value = 'Debes aceptar todos los compromisos.'
    return
  }
  if (!commit.value.accepted) {
    error.value = 'Debes aceptar los términos de adopción.'
    return
  }
  if (!commit.value.signature.trim()) {
    error.value = 'Ingresa tu nombre completo como firma.'
    return
  }
  error.value = ''
  emit('submit', { ...commit.value })
}
</script>

<template>
  <form class="flex flex-col gap-5" @submit.prevent="handleSubmit">
    <h2 class="text-xl font-bold text-heading">Acuerdo de adopción</h2>
    <p class="text-sm text-dark/70">
      Por favor lee y acepta los siguientes compromisos para completar tu postulación.
    </p>

    <div class="flex flex-col gap-3">
      <label
        v-for="a in AGREEMENTS"
        :key="a.key"
        class="flex items-start gap-3 cursor-pointer group"
      >
        <div
          @click="toggleAgreement(a.key)"
          role="checkbox"
          :aria-checked="commit.agreements.includes(a.key)"
          :tabindex="0"
          @keydown.enter.prevent="toggleAgreement(a.key)"
          @keydown.space.prevent="toggleAgreement(a.key)"
          :class="[
            'w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center transition-colors',
            commit.agreements.includes(a.key)
              ? 'bg-olive border-olive'
              : 'border-border-subtle group-hover:border-olive/50',
          ]"
        >
          <svg v-if="commit.agreements.includes(a.key)" class="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <span class="text-sm text-dark">{{ a.text }}</span>
      </label>
    </div>

    <div class="h-px bg-muted" />

    <label class="flex items-start gap-3 cursor-pointer">
      <div
        @click="commit.accepted = !commit.accepted"
        role="checkbox"
        :aria-checked="commit.accepted"
        :tabindex="0"
        @keydown.enter.prevent="commit.accepted = !commit.accepted"
        @keydown.space.prevent="commit.accepted = !commit.accepted"
        :class="[
          'w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center transition-colors',
          commit.accepted ? 'bg-olive border-olive' : 'border-border-subtle hover:border-olive/50',
        ]"
      >
        <svg v-if="commit.accepted" class="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="4">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span class="text-sm text-dark">
        Acepto los <strong>términos y condiciones</strong> del proceso de adopción
      </span>
    </label>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-dark">Firma (nombre completo) <span class="text-red-500">*</span></label>
      <input
        v-model="commit.signature"
        type="text"
        placeholder="Escribe tu nombre completo como firma"
        class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
      >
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
        Enviar solicitud
      </button>
    </div>
  </form>
</template>
