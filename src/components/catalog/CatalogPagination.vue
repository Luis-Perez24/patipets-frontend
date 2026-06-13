<script setup>
defineProps({
  currentPage: { type: Number, required: true },
  totalPages: { type: Number, required: true },
})
const emit = defineEmits(['page-change'])
</script>

<template>
  <div v-if="totalPages > 1" class="flex items-center justify-center gap-2">
    <button
      :disabled="currentPage <= 1"
      @click="emit('page-change', currentPage - 1)"
      class="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed text-dark hover:bg-[#e5e2df] transition-colors"
    >
      Anterior
    </button>
    <button
      v-for="p in totalPages"
      :key="p"
      @click="emit('page-change', p)"
      :class="[
        'w-9 h-9 rounded-lg text-sm font-semibold transition-colors',
        p === currentPage
          ? 'bg-olive text-white'
          : 'text-dark hover:bg-[#e5e2df]',
      ]"
    >
      {{ p }}
    </button>
    <button
      :disabled="currentPage >= totalPages"
      @click="emit('page-change', currentPage + 1)"
      class="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed text-dark hover:bg-[#e5e2df] transition-colors"
    >
      Siguiente
    </button>
  </div>
</template>
