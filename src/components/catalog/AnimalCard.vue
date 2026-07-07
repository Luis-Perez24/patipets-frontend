<script setup>
import { STATUS_LABELS, getAnimalStatusClass } from '@/utils/statusStyles'
import { getAnimalImage } from '@/utils/images'

defineProps({
  animal: {
    type: Object,
    required: true,
  },
  hideLocation: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <router-link
    :to="`/animal/${animal.id}`"
    class="group bg-white rounded-2xl shadow-card border border-muted overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-card-hover transition-all duration-300 ease-brand"
  >
    <div class="h-44 bg-olive/10 flex items-center justify-center relative overflow-hidden">
      <img
        :src="getAnimalImage(animal)"
        :alt="animal.name"
        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
      />
      <span
        :class="getAnimalStatusClass(animal.status)"
        class="absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full"
      >
        {{ STATUS_LABELS[animal.status] }}
      </span>
    </div>
    <div class="p-4 flex flex-col gap-1.5 flex-1">
      <h3 class="text-lg font-bold text-heading">{{ animal.name }}</h3>
      <p class="text-sm text-dark">{{ animal.breed }} · {{ animal.age }} años</p>
      <div v-if="!hideLocation && (animal.location || animal.shelterName)" class="flex items-start gap-1.5 mt-1">
        <svg class="w-3.5 h-3.5 text-dark/60 shrink-0 mt-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span class="text-xs text-dark/70 leading-snug">
          <template v-if="animal.location && animal.shelterName">{{ animal.location }} · {{ animal.shelterName }}</template>
          <template v-else-if="animal.location">{{ animal.location }}</template>
          <template v-else>{{ animal.shelterName }}</template>
        </span>
      </div>
    </div>
  </router-link>
</template>
