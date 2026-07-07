<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { STATUS_LABELS as ANIMAL_STATUS_LABELS } from '@/utils/statusStyles'
import { getAnimalImage } from '@/utils/images'
import { prefersReducedMotion } from '@/utils/motion'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps({
  animal: { type: Object, required: true },
})
const emit = defineEmits(['adoptar', 'apadrinar'])

const auth = useAuthStore()
const router = useRouter()
const reducedMotion = prefersReducedMotion()

const STATUS_LABELS = {
  ...ANIMAL_STATUS_LABELS,
  'en proceso': 'En proceso de adopción',
}

function handleAdoptar() {
  if (!auth.isAuthenticated) {
    router.push(`/login?redirect=/animal/${props.animal.id}`)
    return
  }
  emit('adoptar', props.animal)
}

function handleApadrinar() {
  if (!auth.isAuthenticated) {
    router.push(`/login?redirect=/animal/${props.animal.id}`)
    return
  }
  emit('apadrinar', props.animal)
}
</script>

<template>
  <div
    class="relative w-full h-[500px] md:h-[716px] rounded-xl overflow-hidden bg-gradient-to-br from-olive/20 via-cream to-olive/10"
  >
    <img
      :src="getAnimalImage(animal)"
      :alt="animal.name"
      :class="['absolute inset-0 w-full h-full object-cover', { 'animate-kenburns': !reducedMotion }]"
    />
    <div class="absolute inset-0 bg-gradient-to-t from-cream via-cream/60 to-transparent" />

    <div
      class="absolute bottom-0 left-0 w-full md:w-1/2 p-8 md:p-12 flex flex-col gap-3"
    >
      <div class="animate-fade-up flex items-center gap-3 flex-wrap" style="animation-delay: 0ms">
        <span
          v-if="animal.status === 'disponible'"
          class="bg-peach text-[#2f1400] text-xs font-bold px-3 py-1 rounded-full tracking-wide"
        >
          ADOPCIÓN URGENTE
        </span>
        <span
          v-else
          class="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full tracking-wide"
        >
          {{ STATUS_LABELS[animal.status] }}
        </span>
        <span class="bg-muted text-heading text-xs px-3 py-1 rounded-full tracking-wide uppercase">
          {{ animal.breed }}
        </span>
        <span class="bg-muted text-heading text-xs px-3 py-1 rounded-full tracking-wide uppercase">
          {{ animal.species }}
        </span>
        <span class="bg-muted text-heading text-xs px-3 py-1 rounded-full tracking-wide uppercase">
          {{ animal.size === 'pequeño' ? 'Pequeño' : animal.size === 'mediano' ? 'Mediano' : 'Grande' }}
        </span>
        <span class="bg-muted text-heading text-xs px-3 py-1 rounded-full tracking-wide uppercase">
          {{ animal.ageGroup === 'cachorro' ? 'Cachorro' : animal.ageGroup === 'adulto' ? 'Adulto' : 'Senior' }}
        </span>
        <span v-if="animal.sexo" class="bg-muted text-heading text-xs px-3 py-1 rounded-full tracking-wide uppercase">
          {{ animal.sexo }}
        </span>
        <span v-if="animal.peso" class="bg-muted text-heading text-xs px-3 py-1 rounded-full tracking-wide uppercase">
          {{ animal.peso }} kg
        </span>
      </div>

      <h1
        class="animate-fade-up font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-heading -tracking-[0.02em]"
        style="animation-delay: 100ms"
      >
        {{ animal.name }}
      </h1>

      <p
        class="animate-fade-up text-base md:text-lg text-dark leading-relaxed max-w-md"
        style="animation-delay: 200ms"
      >
        {{ animal.description }}
      </p>

      <div v-if="animal.status?.toLowerCase() !== 'adoptado'" class="animate-fade-up flex items-center gap-4 pt-2" style="animation-delay: 300ms">
        <AppButton variant="primary" size="lg" @click="handleAdoptar">
          <template #icon-left>
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </template>
          Adoptar
        </AppButton>
        <AppButton variant="secondary" size="lg" @click="handleApadrinar">
          <template #icon-left>
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </template>
          Apadrinar
        </AppButton>
      </div>
    </div>
  </div>
</template>
