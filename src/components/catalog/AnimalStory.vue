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
    class="relative bg-white rounded-xl border border-muted shadow-card hover:shadow-card-hover hover:-translate-y-0.5 p-6 md:p-8 overflow-hidden transition-all duration-700 ease-brand"
    :class="visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
  >
    <svg
      aria-hidden="true"
      class="absolute -top-3 -left-2 w-20 h-20 text-olive/[0.06]"
      viewBox="0 0 24 24" fill="currentColor"
    >
      <path d="M9.983 3v7.391c0 5.704-3.731 9.57-8.983 10.609l-.995-2.151c2.432-.917 3.995-3.638 3.995-5.849h-4v-10h9.983zm14.017 0v7.391c0 5.704-3.748 9.571-9 10.609l-.996-2.151c2.433-.917 3.996-3.638 3.996-5.849h-3.983v-10h9.983z" />
    </svg>

    <div class="relative flex items-center gap-3 mb-4">
      <span class="w-9 h-9 rounded-full bg-olive/10 flex items-center justify-center shrink-0">
        <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </span>
      <h2 class="text-2xl font-bold text-heading">Historia</h2>
    </div>

    <p class="relative text-dark leading-relaxed text-base md:text-lg whitespace-pre-line">{{ animal.story }}</p>
  </section>
</template>
