<script setup>
import { computed, useId } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  type: { type: String, default: 'text' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  error: { type: String, default: '' },
  id: { type: String, default: null },
})
defineEmits(['update:modelValue', 'blur'])

const autoId = useId()
const inputId = computed(() => props.id || autoId)
const errorId = computed(() => `${inputId.value}-error`)
</script>

<template>
  <div class="flex flex-col gap-2">
    <div v-if="label || $slots.label" class="flex items-center justify-between">
      <label :for="inputId" class="text-dark text-sm font-medium">{{ label }}</label>
      <slot name="label-action" />
    </div>

    <div class="relative group">
      <span
        v-if="$slots.icon"
        class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-placeholder group-focus-within:text-olive transition-colors duration-200 pointer-events-none"
      >
        <slot name="icon" />
      </span>
      <input
        :id="inputId"
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :aria-invalid="!!error"
        :aria-describedby="error ? errorId : undefined"
        :class="[
          'w-full rounded-md border bg-white py-2.5 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 transition-shadow',
          $slots.icon ? 'pl-10' : 'pl-4',
          error ? 'border-red-300 focus:ring-red-200 focus:border-red-400' : 'border-muted focus:ring-olive/40 focus:border-olive',
        ]"
        @input="$emit('update:modelValue', $event.target.value)"
        @blur="$emit('blur', $event)"
      >
    </div>

    <Transition name="field-error">
      <p v-if="error" :id="errorId" class="text-red-600 text-xs font-medium">
        {{ error }}
      </p>
    </Transition>
  </div>
</template>

<style scoped>
.field-error-enter-active,
.field-error-leave-active {
  transition: all 0.15s ease;
}
.field-error-enter-from,
.field-error-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
