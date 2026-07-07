<script setup>
defineProps({
  activities: { type: Array, required: true },
})

import AppEmptyState from '@/components/ui/AppEmptyState.vue'

const ACTIVITY_ICONS = {
  adopcion: 'heart',
  postulacion: 'document',
}
</script>

<template>
  <div class="bg-card-bg rounded-xl p-6">
    <h3 class="text-lg font-bold text-heading mb-6">Actividad Reciente</h3>
    <AppEmptyState
      v-if="!activities.length"
      title="Sin actividad reciente"
      description="Tu historial está un poco tranquilo. ¡Explora el catálogo o participa en convocatorias para llenarlo de recuerdos!"
      icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
    <div v-else class="flex flex-col gap-4">
      <div v-for="act in activities" :key="act.id" class="flex items-start gap-4">
        <div class="w-10 h-10 rounded-full bg-cream flex items-center justify-center shrink-0">
          <svg v-if="ACTIVITY_ICONS[act.type] === 'heart'" class="w-3 h-3 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <svg v-else class="w-3 h-3 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        </div>
        <div class="flex flex-col gap-1">
          <p class="text-sm text-heading">
            <span class="font-medium">{{ act.title }}</span>
            <span class="font-normal">{{ act.description }}</span>
          </p>
          <span class="text-xs text-dark/60">{{ new Date(act.timestamp).toLocaleDateString('es-CL', { month: 'long', day: 'numeric' }) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
