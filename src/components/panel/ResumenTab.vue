<script setup>
defineProps({
  shelter: { type: Object, required: true },
  animals: { type: Array, required: true },
  applications: { type: Array, default: () => [] },
})

const STATS_CARD = 'bg-white rounded-xl border border-[#e5e2df] p-5 flex flex-col gap-1'
const STATS_VAL = 'text-3xl font-bold text-[#1c1b1a]'
const STATS_LBL = 'text-xs text-dark/60 font-medium uppercase tracking-wide'
</script>

<template>
  <div class="flex flex-col gap-6">
    <h2 class="text-xl font-bold text-[#1c1b1a]">Resumen</h2>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div :class="STATS_CARD">
        <span :class="STATS_VAL">{{ animals.length }}</span>
        <span :class="STATS_LBL">Total animales</span>
      </div>
      <div :class="STATS_CARD">
        <span :class="STATS_VAL">{{ animals.filter(a => a.status === 'disponible').length }}</span>
        <span :class="STATS_LBL">Disponibles</span>
      </div>
      <div :class="STATS_CARD">
        <span :class="STATS_VAL">{{ applications.filter(a => a.status === 'pendiente').length }}</span>
        <span :class="STATS_LBL">Postulaciones pendientes</span>
      </div>
      <div :class="STATS_CARD">
        <span :class="STATS_VAL">{{ shelter.foundedYear }}</span>
        <span :class="STATS_LBL">Refugio desde</span>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-[#e5e2df] p-5">
      <h3 class="text-sm font-bold text-[#1c1b1a] mb-3">Actividad reciente</h3>
      <div v-if="animals.length === 0 && applications.length === 0" class="text-sm text-dark/60 py-4 text-center">
        No hay actividad registrada aún.
      </div>
      <div v-else class="flex flex-col gap-2">
        <div
          v-for="a in animals.slice(-3).reverse()"
          :key="'a'+a.id"
          class="flex items-center gap-3 text-sm"
        >
          <div class="w-2 h-2 rounded-full bg-olive shrink-0" />
          <span class="text-dark"><strong>{{ a.name }}</strong> — {{ a.breed }} ({{ a.status }})</span>
        </div>
        <div
          v-for="p in applications.slice(-3).reverse()"
          :key="'p'+p.id"
          class="flex items-center gap-3 text-sm"
        >
          <div class="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
          <span class="text-dark">Postulación para <strong>{{ p.animalName }}</strong> por {{ p.userName }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
