<script setup>
import AnimalCard from './AnimalCard.vue'

defineProps({
  animals: { type: Array, required: true },
})
</script>

<template>
  <section v-if="animals.length">
    <h2 class="text-2xl font-bold text-[#1c1b1a] mb-6">También te podrían interesar</h2>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimalCard v-for="animal in animals" :key="animal.id" :animal="animal" />
    </div>
  </section>
</template>
