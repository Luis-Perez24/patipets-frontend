<script setup>
import AppSpinner from './AppSpinner.vue'

const props = defineProps({
  variant: { type: String, default: 'primary' }, // primary | secondary | ghost
  size: { type: String, default: 'md' }, // sm | md | lg
  type: { type: String, default: 'button' },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})

const VARIANTS = {
  primary:
    'bg-olive text-white shadow-md hover:bg-olive/90 hover:shadow-lg active:scale-95',
  secondary:
    'bg-muted border border-border-subtle/20 text-heading hover:bg-muted-hover active:scale-95',
  ghost:
    'bg-transparent text-olive font-semibold hover:underline active:scale-95',
}

const SIZES = {
  sm: 'text-sm px-4 py-2 gap-1.5',
  md: 'text-base px-6 py-3 gap-2',
  lg: 'text-base px-8 py-3.5 gap-2',
}
</script>

<template>
  <button
    :type="props.type"
    :disabled="props.disabled || props.loading"
    :class="[
      'relative inline-flex items-center justify-center font-semibold rounded-md transition-all duration-300 ease-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive/40 disabled:opacity-60 disabled:cursor-not-allowed disabled:pointer-events-none',
      VARIANTS[props.variant],
      SIZES[props.size],
    ]"
  >
    <Transition name="fade" mode="out-in">
      <span v-if="props.loading" key="loading" class="inline-flex items-center gap-2">
        <AppSpinner size="sm" />
        <slot name="loading">Cargando…</slot>
      </span>
      <span v-else key="content" class="inline-flex items-center gap-2">
        <slot name="icon-left" />
        <slot />
        <slot name="icon-right" />
      </span>
    </Transition>
  </button>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
