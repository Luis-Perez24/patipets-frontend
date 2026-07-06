<script setup>
import { getAnimalImage } from '@/utils/images'
import { STATUS_LABELS } from '@/utils/statusStyles'

defineProps({
  historial: { type: Object, required: true },
})

const emit = defineEmits(['animal-click'])
</script>

<template>
  <section class="mt-12">
    <h2 class="text-2xl font-bold text-heading mb-6">Historial del refugio</h2>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div class="bg-white rounded-xl border border-muted p-5">
        <p class="text-sm text-dark/60 font-medium">Animales registrados</p>
        <p class="text-3xl font-bold text-heading mt-2">{{ historial.totalAnimales }}</p>
      </div>
      <div class="bg-white rounded-xl border border-muted p-5">
        <p class="text-sm text-dark/60 font-medium">Adopciones concretadas</p>
        <p class="text-3xl font-bold text-olive mt-2">{{ historial.totalAdopciones }}</p>
      </div>
      <div class="bg-white rounded-xl border border-muted p-5">
        <p class="text-sm text-dark/60 font-medium">Adoptados en el historial</p>
        <p class="text-3xl font-bold text-dark/80 mt-2">{{ historial.animalesAdoptados.length }}</p>
      </div>
    </div>

    <div v-if="historial.animalesAdoptados.length > 0">
      <h3 class="text-lg font-bold text-heading mb-4">Animales que encontraron hogar</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="animal in historial.animalesAdoptados"
          :key="animal.id"
          class="bg-white rounded-xl border border-muted overflow-hidden opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
          @click="emit('animal-click', animal.id)"
        >
          <div class="aspect-[4/3] bg-muted/30 flex items-center justify-center overflow-hidden">
            <img
              :src="getAnimalImage(animal)"
              :alt="animal.name"
              class="w-full h-full object-cover"
            />
          </div>
          <div class="p-4">
            <div class="flex items-center justify-between">
              <h4 class="font-bold text-heading">{{ animal.name }}</h4>
              <span class="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                {{ STATUS_LABELS[animal.status] || 'Adoptado' }}
              </span>
            </div>
            <p class="text-sm text-dark/60 mt-1">{{ animal.species }} - {{ animal.breed }}</p>
            <p class="text-xs text-dark/50 mt-1">{{ animal.age }} años</p>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">Este refugio aún no tiene adopciones concretadas.</p>
    </div>
  </section>
</template>
