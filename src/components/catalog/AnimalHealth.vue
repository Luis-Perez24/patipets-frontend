<script setup>
import { computed } from 'vue'
import { useScrollReveal } from '@/composables/useScrollReveal'

const props = defineProps({
  animal: { type: Object, required: true },
})

const personalityTags = computed(() => {
  return (props.animal.personality || '')
    .split(',')
    .map(t => t.trim())
    .filter(Boolean)
})

const healthBadgeClass = computed(() => {
  const h = (props.animal.health || '').toLowerCase()
  if (/(excelente|sano|saludable|buena)/.test(h)) return 'bg-green-100 text-green-800'
  if (/(regular|tratamiento|recupera)/.test(h)) return 'bg-amber-100 text-amber-800'
  if (/(enfermo|delicado|cr[oó]nico|grave)/.test(h)) return 'bg-rose-100 text-rose-800'
  return 'bg-olive/10 text-olive'
})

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
      <div class="group bg-white rounded-xl border border-muted shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 ease-brand p-6">
        <div class="flex items-center gap-3 mb-4">
          <span class="w-9 h-9 rounded-full bg-olive/10 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
            <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <h3 class="text-lg font-semibold text-heading">Personalidad</h3>
        </div>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="tag in personalityTags"
            :key="tag"
            class="bg-olive/10 text-olive text-xs font-semibold px-3 py-1.5 rounded-full"
          >
            {{ tag }}
          </span>
        </div>
      </div>

      <div class="group bg-white rounded-xl border border-muted shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 ease-brand p-6">
        <div class="flex items-center gap-3 mb-4">
          <span class="w-9 h-9 rounded-full bg-olive/10 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
            <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </span>
          <h3 class="text-lg font-semibold text-heading">Estado de Salud</h3>
        </div>
        <div class="flex items-center gap-2 mb-3">
          <span
            :class="healthBadgeClass"
            class="text-xs font-semibold px-2.5 py-1 rounded-full"
          >
            {{ animal.health }}
          </span>
          <span class="text-dark/60 text-sm">{{ animal.age }} años</span>
        </div>
        <div class="flex flex-wrap gap-2">
          <span class="bg-card-bg text-dark text-xs px-3 py-1.5 rounded-full border border-muted">
            {{ animal.size === 'pequeño' ? 'Pequeño' : animal.size === 'mediano' ? 'Mediano' : 'Grande' }}
          </span>
          <span class="bg-card-bg text-dark text-xs px-3 py-1.5 rounded-full border border-muted">
            {{ animal.ageGroup === 'cachorro' ? 'Cachorro' : animal.ageGroup === 'adulto' ? 'Adulto' : 'Senior' }}
          </span>
          <span class="bg-card-bg text-dark text-xs px-3 py-1.5 rounded-full border border-muted">
            {{ animal.species }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
