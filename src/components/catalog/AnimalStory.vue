<script setup>
import { useScrollReveal } from '@/composables/useScrollReveal'

defineProps({
  animal: { type: Object, required: true },
})

const { target, visible } = useScrollReveal()
</script>

<template>
  <section
    ref="target"
    class="transition-all duration-700 ease-brand"
    :class="visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
  >
    <h2 class="text-2xl font-bold text-heading mb-4">Historia</h2>
    <p class="text-dark leading-relaxed text-base md:text-lg">{{ animal.story }}</p>
  </section>
</template>
