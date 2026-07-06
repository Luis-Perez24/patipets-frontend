<script setup>
import { computed } from 'vue'

const props = defineProps({
  shelter: { type: Object, required: true },
  animals: { type: Array, required: true },
  applications: { type: Array, default: () => [] },
  alerts: { type: Array, default: () => [] },
})

const stats = computed(() => {
  const available = props.animals.filter(a => a.status === 'disponible').length
  const pending = props.applications.filter(a => a.status === 'pendiente').length
  const completed = props.applications.filter(a => a.status === 'completada' || a.status === 'aprobada').length
  const total = props.applications.length
  const conversionRate = total > 0 ? Math.round((completed / total) * 100) : 0
  const activeAlerts = props.alerts.filter(a => a.status === 'activa' || a.status === 'active').length
  const resolvedAlerts = props.alerts.filter(a => a.status === 'resuelta' || a.status === 'resolved').length
  const alertResolutionRate = props.alerts.length > 0 ? Math.round((resolvedAlerts / props.alerts.length) * 100) : 0
  return { available, pending, completed, total, conversionRate, activeAlerts, resolvedAlerts, alertResolutionRate }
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
    ...props.alerts.filter(a => a.status === 'resuelta' || a.status === 'resolved').map(a => ({
      type: 'alert',
      id: 'l' + a.id,
      date: a.updatedAt || a.createdAt || null,
      text: `Alerta resuelta: ${a.title}`,
      meta: '',
      icon: '✅',
      color: 'bg-green-50 text-green-700',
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

function formatRelativeTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now - date
  const diffMin = Math.floor(diffMs / 60000)
  const diffH = Math.floor(diffMin / 60)
  const diffD = Math.floor(diffH / 24)

  if (diffMin < 1) return 'ahora'
  if (diffMin < 60) return `hace ${diffMin} min`
  if (diffH < 24) return `hace ${diffH} h`
  if (diffD < 7) return `hace ${diffD} d`

  return date.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })
}

const uniqueSponsors = computed(() => {
  const ids = new Set()
  for (const p of props.applications || []) {
    if (p.userId) ids.add(p.userId)
  }
  return ids.size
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
              <p class="text-xs text-dark/50 mt-1">{{ stats.available }} disponibles</p>
            </div>
            <div class="text-3xl opacity-30 group-hover:opacity-50 transition-opacity">🐾</div>
          </div>
        </div>

        <div class="group bg-white rounded-xl border border-muted/50 p-6 hover:border-amber-300/50 hover:shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-dark/60 font-medium">Postulaciones</p>
              <p class="text-3xl font-bold text-amber-600 mt-2">{{ stats.pending }}</p>
              <p class="text-xs text-dark/50 mt-1">de {{ stats.total }} totales</p>
            </div>
            <div class="text-3xl opacity-30 group-hover:opacity-50 transition-opacity">📋</div>
          </div>
        </div>

        <div class="group bg-white rounded-xl border border-muted/50 p-6 hover:border-blue-300/50 hover:shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-dark/60 font-medium">Tasa de conversión</p>
              <p class="text-3xl font-bold text-blue-600 mt-2">{{ stats.conversionRate }}%</p>
              <p class="text-xs text-dark/50 mt-1">{{ stats.completed }} completadas</p>
            </div>
            <div class="text-3xl opacity-30 group-hover:opacity-50 transition-opacity">💚</div>
          </div>
        </div>

        <div class="group bg-white rounded-xl border border-muted/50 p-6 hover:border-green-300/50 hover:shadow-sm transition-all">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-dark/60 font-medium">Alertas activas</p>
              <p class="text-3xl font-bold text-green-600 mt-2">{{ stats.activeAlerts }}</p>
              <p class="text-xs text-dark/50 mt-1">{{ stats.alertResolutionRate }}% resueltas</p>
            </div>
            <div class="text-3xl opacity-30 group-hover:opacity-50 transition-opacity">📣</div>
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
            <p v-if="item.meta" class="text-xs text-dark/60 mt-0.5">{{ item.meta }}</p>
          </div>
          <span class="ml-auto shrink-0 text-xs text-dark/40">{{ formatRelativeTime(item.date) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
