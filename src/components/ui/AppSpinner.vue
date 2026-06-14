<script setup>
defineProps({
  size: { type: String, default: 'md' },
})

const SIZES = { sm: 'w-4 h-4 border-2', md: 'w-6 h-6 border-3', lg: 'w-8 h-8 border-4', xl: 'w-10 h-10 border-4' }
</script>

<template>
  <div
    :class="[SIZES[size], 'border-olive/30 border-t-olive rounded-full animate-spin']"
  />
</template>
