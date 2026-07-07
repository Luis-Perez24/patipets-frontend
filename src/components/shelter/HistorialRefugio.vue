<script setup>
import AnimalCard from '@/components/catalog/AnimalCard.vue'

defineProps({
  historial: { type: Object, required: true },
})

const emit = defineEmits(['animal-click'])
</script>

<template>
  <section class="mt-12">
    <h2 class="text-2xl font-extrabold text-heading mb-6">Historial del refugio</h2>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div class="bg-white rounded-3xl border border-black/5 p-6 shadow-sm">
        <p class="text-sm text-dark/50 font-bold uppercase tracking-wider">Animales registrados</p>
        <p class="text-4xl font-extrabold text-heading mt-2">{{ historial.totalAnimales }}</p>
      </div>
      <div class="bg-white rounded-3xl border border-black/5 p-6 shadow-sm relative overflow-hidden group">
        <div class="absolute right-0 top-0 w-24 h-24 bg-olive/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-olive/10 transition-colors"></div>
        <p class="text-sm text-dark/50 font-bold uppercase tracking-wider relative z-10">Adopciones concretadas</p>
        <p class="text-4xl font-extrabold text-olive mt-2 relative z-10">{{ historial.totalAdopciones }}</p>
      </div>
      <div class="bg-white rounded-3xl border border-black/5 p-6 shadow-sm">
        <p class="text-sm text-dark/50 font-bold uppercase tracking-wider">Adoptados visibles</p>
        <p class="text-4xl font-extrabold text-dark mt-2">{{ historial.animalesAdoptados.length }}</p>
      </div>
    </div>

    <div v-if="historial.animalesAdoptados.length > 0">
      <h3 class="text-xl font-extrabold text-heading mb-6 flex items-center gap-2">
        <svg class="w-6 h-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
        Animales que encontraron hogar
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimalCard
          v-for="animal in historial.animalesAdoptados"
          :key="animal.id"
          :animal="animal"
          :hide-location="true"
          @click="emit('animal-click', animal.id)"
        />
      </div>
    </div>

    <div v-else class="bg-white rounded-3xl border border-black/5 p-12 text-center shadow-sm">
      <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 class="text-lg font-bold text-heading">Sin adopciones aún</h3>
      <p class="text-dark/50 text-sm mt-1 font-medium">Este refugio aún no tiene adopciones concretadas en su historial.</p>
    </div>
  </section>
</template>
