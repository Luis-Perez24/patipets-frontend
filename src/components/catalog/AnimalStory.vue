<script setup>
defineProps({
  animal: { type: Object, required: true },
})
</script>

<template>
  <section>
    <h2 class="text-2xl font-bold text-heading mb-4">Historia</h2>
    <p class="text-dark leading-relaxed text-base md:text-lg">{{ animal.story }}</p>
  </section>
</template>
