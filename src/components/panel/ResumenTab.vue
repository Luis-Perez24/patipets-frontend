<script setup>
import { computed } from 'vue'

const props = defineProps({
  shelter: { type: Object, required: true },
  animals: { type: Array, required: true },
  applications: { type: Array, default: () => [] },
})

const stats = computed(() => {
  const available = props.animals.filter(a => a.status === 'disponible').length
  const pending = props.applications.filter(a => a.status === 'pendiente').length
  const completed = props.applications.filter(a => a.status === 'completada' || a.status === 'aprobada').length
  return { available, pending, completed }
})

const recentActivity = computed(() => {
  const items = [
    ...props.animals.map(a => ({
      type: 'animal',
      id: 'a' + a.id,
      date: a.createdAt || null,
      text: `Nuevo animal registrado: ${a.name}`,
      meta: a.breed,
      icon: '🐾',
      color: 'bg-olive/10 text-olive',
    })),
    ...props.applications.map(p => ({
      type: 'application',
      id: 'p' + p.id,
      date: p.createdAt || null,
      text: `Postulación para ${p.animalName}`,
      meta: `por ${p.userName}`,
      icon: '📋',
      color: 'bg-amber-50 text-amber-700',
    })),
  ]
  return items
    .sort((a, b) => {
      const da = a.date ? new Date(a.date).getTime() : 0
      const db = b.date ? new Date(b.date).getTime() : 0
      return db - da
    })
    .slice(0, 5)
})
</script>

<template>
  <div class="flex flex-col gap-8 pb-8">
    <div>
      <h2 class="text-2xl font-bold text-heading mb-6">Panel de Control</h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="group bg-white rounded-xl border border-muted/50 p-6 hover:border-olive/30 hover:shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-dark/60 font-medium">Total de animales</p>
              <p class="text-3xl font-bold text-heading mt-2">{{ animals.length }}</p>
            </div>
            <div class="text-3xl opacity-30 group-hover:opacity-50 transition-opacity">🐾</div>
          </div>
        </div>

        <div class="group bg-white rounded-xl border border-muted/50 p-6 hover:border-green-300/50 hover:shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-dark/60 font-medium">Disponibles</p>
              <p class="text-3xl font-bold text-green-600 mt-2">{{ stats.available }}</p>
            </div>
            <div class="text-3xl opacity-30 group-hover:opacity-50 transition-opacity">✨</div>
          </div>
        </div>

        <div class="group bg-white rounded-xl border border-muted/50 p-6 hover:border-amber-300/50 hover:shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-dark/60 font-medium">Postulaciones pendientes</p>
              <p class="text-3xl font-bold text-amber-600 mt-2">{{ stats.pending }}</p>
            </div>
            <div class="text-3xl opacity-30 group-hover:opacity-50 transition-opacity">📋</div>
          </div>
        </div>

        <div class="group bg-white rounded-xl border border-muted/50 p-6 hover:border-blue-300/50 hover:shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-dark/60 font-medium">Adopciones completadas</p>
              <p class="text-3xl font-bold text-blue-600 mt-2">{{ stats.completed }}</p>
            </div>
            <div class="text-3xl opacity-30 group-hover:opacity-50 transition-opacity">💚</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-gradient-to-br from-white to-olive/5 rounded-xl border border-muted/50 p-6">
      <div class="flex items-center gap-3 mb-6">
        <div class="w-2 h-2 rounded-full bg-olive" />
        <h3 class="font-bold text-heading">Actividad reciente</h3>
      </div>

      <div v-if="recentActivity.length === 0" class="text-center py-8">
        <p class="text-dark/50 text-sm">No hay actividad registrada aún</p>
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="item in recentActivity"
          :key="item.id"
          class="flex items-center gap-4 p-3 rounded-lg hover:bg-white/50 transition-colors"
        >
          <div :class="['w-10 h-10 rounded-lg flex items-center justify-center text-lg', item.color]">
            {{ item.icon }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-heading">{{ item.text }}</p>
            <p class="text-xs text-dark/60 mt-0.5">{{ item.meta }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
