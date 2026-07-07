<script setup>
import { useScrollReveal } from '@/composables/useScrollReveal'

defineProps({
  animal: { type: Object, required: true },
})

const HEALTH_LABELS = {
  Excelente: 'bg-green-100 text-green-800',
  Buena: 'bg-blue-100 text-blue-800',
  Regular: 'bg-amber-100 text-amber-800',
}

const { target, visible } = useScrollReveal()
</script>

<template>
  <section
    ref="target"
    class="transition-all duration-700 ease-brand"
    :class="visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
  >
    <h2 class="text-2xl font-bold text-heading mb-4">Personalidad y Salud</h2>
    <div class="grid md:grid-cols-2 gap-6">
      <div class="bg-card-bg rounded-xl p-6">
        <div class="flex items-center gap-2 mb-3">
          <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 class="text-lg font-semibold text-heading">Personalidad</h3>
        </div>
        <p class="text-dark text-sm leading-relaxed">{{ animal.personality }}</p>
      </div>

      <div class="bg-card-bg rounded-xl p-6">
        <div class="flex items-center gap-2 mb-3">
          <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <h3 class="text-lg font-semibold text-heading">Estado de Salud</h3>
        </div>
        <div class="flex items-center gap-2 mb-3">
          <span
            :class="HEALTH_LABELS[animal.health]"
            class="text-xs font-semibold px-2.5 py-1 rounded-full"
          >
            {{ animal.health }}
          </span>
          <span class="text-dark/60 text-sm">{{ animal.age }} años</span>
        </div>
        <div class="flex flex-wrap gap-2">
          <span class="bg-white text-dark text-xs px-3 py-1.5 rounded-full border border-muted">
            {{ animal.size === 'pequeño' ? 'Pequeño' : animal.size === 'mediano' ? 'Mediano' : 'Grande' }}
          </span>
          <span class="bg-white text-dark text-xs px-3 py-1.5 rounded-full border border-muted">
            {{ animal.ageGroup === 'cachorro' ? 'Cachorro' : animal.ageGroup === 'adulto' ? 'Adulto' : 'Senior' }}
          </span>
          <span class="bg-white text-dark text-xs px-3 py-1.5 rounded-full border border-muted">
            {{ animal.species }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
