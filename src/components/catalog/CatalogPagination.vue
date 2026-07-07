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
      class="px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed text-dark hover:bg-white hover:shadow-sm transition-all duration-300 active:scale-95 border border-transparent hover:border-black/5"
    >
      Anterior
    </button>
    <button
      v-for="p in totalPages"
      :key="p"
      @click="emit('page-change', p)"
      :class="[
        'w-10 h-10 rounded-xl text-sm font-bold transition-all duration-300 active:scale-95 hover:-translate-y-0.5 border',
        p === currentPage
          ? 'bg-olive text-white shadow-md border-olive'
          : 'bg-transparent text-dark hover:bg-white hover:shadow-sm border-transparent hover:border-black/5',
      ]"
    >
      {{ p }}
    </button>
    <button
      :disabled="currentPage >= totalPages"
      @click="emit('page-change', currentPage + 1)"
      class="px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed text-dark hover:bg-white hover:shadow-sm transition-all duration-300 active:scale-95 border border-transparent hover:border-black/5"
    >
      Siguiente
    </button>
  </div>
</template>
