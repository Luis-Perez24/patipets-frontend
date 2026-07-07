<script setup>
import AnimalCard from './AnimalCard.vue'
import { useScrollReveal } from '@/composables/useScrollReveal'

defineProps({
  animals: { type: Array, required: true },
})

const { target, visible } = useScrollReveal()
</script>

<template>
  <section
    v-if="animals.length"
    ref="target"
    class="transition-all duration-700 ease-brand"
    :class="visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
  >
    <h2 class="text-2xl font-bold text-heading mb-6">También te podrían interesar</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimalCard v-for="animal in animals" :key="animal.id" :animal="animal" />
    </div>
  </section>
</template>
