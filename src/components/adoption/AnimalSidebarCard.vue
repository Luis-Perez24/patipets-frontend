<script setup>
import { STATUS_LABELS } from '@/utils/statusStyles'
import { getAnimalImage } from '@/utils/images'

defineProps({
  animal: { type: Object, required: true },
  progress: { type: Number, default: null },
})
</script>

<template>
  <div class="bg-white rounded-xl border border-muted overflow-hidden">
    <div class="h-40 bg-gradient-to-br from-olive/20 to-olive/5 flex items-center justify-center overflow-hidden">
      <img
        :src="getAnimalImage(animal)"
        :alt="animal.name"
        class="w-full h-full object-cover"
      />
    </div>

    <div class="p-5 flex flex-col gap-3">
      <div>
        <h3 class="text-lg font-bold text-heading">{{ animal.name }}</h3>
        <p class="text-sm text-dark/70">{{ animal.breed }} · {{ animal.age }} años</p>
      </div>

      <div class="flex flex-wrap gap-1.5">
        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-olive/10 text-olive">
          {{ animal.species }}
        </span>
        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-muted text-dark">
          {{ animal.size }}
        </span>
        <span
          :class="[
            'text-xs font-semibold px-2.5 py-0.5 rounded-full',
            animal.status === 'disponible' ? 'bg-green-100 text-green-800' :
              animal.status === 'en proceso' ? 'bg-amber-100 text-amber-800' :
                'bg-gray-200 text-gray-600',
          ]"
        >
          {{ STATUS_LABELS[animal.status] }}
        </span>
      </div>

      <div class="h-px bg-muted" />

      <div class="flex flex-col gap-2 text-sm text-dark">
        <div class="flex items-center gap-2">
          <svg class="w-3.5 h-3.5 shrink-0 text-olive/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span>{{ Array.isArray(animal.health) ? animal.health.join(', ') : animal.health }}</span>
        </div>
        <div class="flex items-center gap-2">
          <svg class="w-3.5 h-3.5 shrink-0 text-olive/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>{{ animal.location }} · {{ animal.shelterName }}</span>
        </div>
      </div>

      <div v-if="animal.story" class="bg-cream/60 rounded-lg p-3">
        <p class="text-xs text-dark/70 italic leading-relaxed">"{{ animal.story }}"</p>
      </div>

      <div v-if="progress !== null" class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between text-xs font-medium text-dark/70">
          <span>Progreso Solicitud</span>
          <span>{{ progress }}%</span>
        </div>
        <div class="h-1.5 rounded-full bg-muted overflow-hidden">
          <div class="h-full bg-olive rounded-full transition-all" :style="{ width: `${progress}%` }" />
        </div>
      </div>
    </div>
  </div>
</template>
