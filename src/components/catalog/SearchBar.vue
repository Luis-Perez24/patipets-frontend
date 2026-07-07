<script setup>
defineProps({
  modelValue: String,
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="flex items-center w-full max-w-md rounded-xl border border-muted bg-white px-4 py-2.5 shadow-sm transition-all duration-300 hover:shadow-md focus-within:ring-2 focus-within:ring-olive/40 focus-within:border-olive">
    <svg class="w-4 h-4 text-dark shrink-0 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
    </svg>
    <input
      :value="modelValue"
      @input="emit('update:modelValue', $event.target.value)"
      type="text"
      placeholder="Buscar..."
      class="bg-transparent w-full text-sm text-heading placeholder:text-dark/30 outline-none"
    />
  </div>
</template>
