<script setup>
defineProps({
  icon: {
    type: String,
    default: 'M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4'
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  actionText: {
    type: String,
    default: ''
  },
  actionTo: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <div class="bg-card-bg rounded-2xl border border-border-subtle/30 p-10 md:p-14 flex flex-col items-center justify-center text-center transition-all duration-300 hover:shadow-sm">
    <div class="w-20 h-20 bg-olive/10 rounded-full flex items-center justify-center mb-6 shadow-inner">
      <svg class="w-10 h-10 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" :d="icon" />
      </svg>
    </div>
    
    <h3 class="text-xl font-bold text-heading mb-2">{{ title }}</h3>
    <p class="text-dark/60 text-sm max-w-sm mx-auto mb-6 leading-relaxed">
      {{ description }}
    </p>

    <router-link
      v-if="actionText && actionTo"
      :to="actionTo"
      class="inline-flex items-center gap-2 bg-olive text-white px-6 py-2.5 rounded-full font-medium text-sm hover:opacity-90 hover:-translate-y-0.5 transition-all shadow-sm"
    >
      {{ actionText }}
      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
      </svg>
    </router-link>
  </div>
</template>
