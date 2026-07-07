<script setup>
import { computed } from 'vue'
import { useScrollReveal } from '@/composables/useScrollReveal'

const props = defineProps({
  animal: { type: Object, required: true },
})

const shelterFullAddress = computed(() => {
  return [props.animal.shelterAddress, props.animal.shelterComuna, props.animal.shelterRegion]
    .filter(Boolean)
    .join(', ')
})

const { target, visible } = useScrollReveal()
</script>

<template>
  <div
    ref="target"
    class="bg-card-bg rounded-xl p-6 flex flex-col gap-4 transition-all duration-700 ease-brand"
    :class="visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
  >
    <div class="flex items-center gap-3">
      <div class="w-12 h-12 rounded-full bg-olive/20 flex items-center justify-center">
        <span class="text-olive font-bold text-lg">{{ animal.shelterName[0] }}</span>
      </div>
      <div>
        <h3 class="text-lg font-semibold text-heading">{{ animal.shelterName }}</h3>
        <p class="text-sm text-dark/70">{{ animal.location }}</p>
      </div>
    </div>

    <div class="h-px bg-muted" />

    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-3 text-sm text-dark">
        <svg class="w-4 h-4 shrink-0 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span>{{ shelterFullAddress }}</span>
      </div>
      <div class="flex items-center gap-3 text-sm text-dark">
        <svg class="w-4 h-4 shrink-0 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
        <span>{{ animal.shelterPhone }}</span>
      </div>
      <div class="flex items-center gap-3 text-sm text-dark">
        <svg class="w-4 h-4 shrink-0 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        <span>{{ animal.shelterEmail }}</span>
      </div>
    </div>
  </div>
</template>
