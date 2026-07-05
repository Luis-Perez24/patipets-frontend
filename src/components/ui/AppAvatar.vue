<script setup>
defineProps({
  src: { type: String, default: null },
  initials: { type: String, default: '' },
  alt: { type: String, default: '' },
  size: { type: String, default: 'md' },
})
</script>

<template>
  <div
    class="rounded-full overflow-hidden shrink-0 flex items-center justify-center"
    :class="{
      'w-8 h-8 text-xs': size === '2xs',
      'w-9 h-9 text-sm': size === 'xs',
      'w-10 h-10 text-sm': size === 'sm',
      'w-12 h-12 text-base': size === 'md',
      'w-14 h-14 text-lg': size === 'lg',
      'w-20 h-20 text-2xl': size === 'xl',
      'w-24 h-24 text-3xl': size === '2xl',
      'w-32 h-32 text-4xl': size === '3xl',
    }"
  >
    <img
      v-if="src"
      :src="src"
      :alt="alt || initials"
      class="w-full h-full object-cover"
    >
    <span v-else class="font-bold leading-none">
      {{ initials || '?' }}
    </span>
  </div>
</template>
