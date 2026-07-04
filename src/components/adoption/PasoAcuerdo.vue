<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  data: { type: Object, required: true },
})
const emit = defineEmits(['update', 'prev', 'submit'])
const commit = ref({
  agreements: props.data.agreements || [],
  accepted: props.data.accepted || false,
  signature: props.data.signature || '',
})

watch(commit, (v) => { emit('update', v) }, { deep: true })

const AGREEMENTS = [
  { key: 'alimentacion', text: 'Me comprometo a proveer alimentación balanceada y agua fresca diariamente.', icon: 'food' },
  { key: 'veterinaria', text: 'Mantendré sus vacunas y desparasitaciones al día con un veterinario certificado.', icon: 'health' },
  { key: 'proteccion', text: 'Protegeré al animal de condiciones climáticas extremas y peligros externos.', icon: 'shield' },
  { key: 'afecto', text: 'Brindaré afecto, tiempo de juego y paseos diarios para su salud mental.', icon: 'heart' },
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
    error.value = 'Debes confirmar que te comprometes formalmente.'
    return
  }
  if (!commit.value.signature.trim()) {
    error.value = 'Ingresa tu nombre completo como firma digital.'
    return
  }
  error.value = ''
  emit('submit', { ...commit.value })
}
</script>

<template>
  <form class="flex flex-col gap-6" @submit.prevent="handleSubmit">
    <div>
      <h2 class="text-xl font-bold text-heading">Compromiso de Adopción</h2>
      <p class="text-sm text-dark/60 mt-1">Por favor lee cuidadosamente nuestra declaración de responsabilidad antes de finalizar.</p>
    </div>

    <div class="bg-cream/60 rounded-xl p-5">
      <h3 class="text-sm font-bold text-heading mb-2">Términos y Condiciones</h3>
      <p class="text-sm text-dark/70 leading-relaxed">
        Al enviar esta solicitud, el adoptante reconoce que el animal es un ser sintiente con
        necesidades específicas. Se compromete a proporcionar un ambiente seguro, libre de
        maltrato y con el espacio adecuado para su desarrollo.
      </p>
      <p class="text-sm text-dark/70 leading-relaxed mt-2">
        PatiPets se reserva el derecho de realizar visitas de seguimiento programadas para
        asegurar el bienestar del animal en su nuevo hogar chileno.
      </p>
    </div>

    <div>
      <h3 class="text-sm font-bold text-heading mb-3">Declaración de Responsabilidad</h3>
      <div class="grid sm:grid-cols-2 gap-3">
        <label
          v-for="a in AGREEMENTS"
          :key="a.key"
          class="flex items-start gap-3 bg-cream/60 rounded-xl p-4 cursor-pointer group"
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
        Confirmo que he leído los términos y me comprometo formalmente a entregar una vida digna
        y amorosa al animal descrito en esta solicitud.
      </span>
    </label>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-dark uppercase tracking-wide text-xs">Firma Digital (Nombre Completo) <span class="text-red-500">*</span></label>
      <input
        v-model="commit.signature"
        type="text"
        placeholder="Ej: Juan Pablo Pérez Silva"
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
        Enviar Solicitud
      </button>
    </div>
  </form>
</template>
