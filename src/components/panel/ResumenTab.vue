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

</script>

<template>
  <div class="flex flex-col gap-10 pb-10">
    <!-- Seccion de KPIs -->
    <div>
      <h2 class="text-xl font-extrabold text-heading mb-5">Vista General</h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <!-- Animales -->
        <div class="group bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div class="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500 pointer-events-none">
            <svg class="w-24 h-24 text-olive" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
          </div>
          <div class="flex items-center gap-4 mb-4 relative z-10">
            <div class="w-12 h-12 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0 border border-olive/20 group-hover:bg-olive group-hover:text-white transition-colors">
              <span class="text-2xl">🐾</span>
            </div>
            <div>
              <p class="text-sm font-bold text-dark/50">Total Animales</p>
            </div>
          </div>
          <div class="relative z-10">
            <p class="text-4xl font-extrabold text-heading">{{ animals.length }}</p>
            <p class="text-sm font-medium text-dark/60 mt-1 flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              {{ stats.available }} disponibles
            </p>
          </div>
        </div>

        <!-- Postulaciones -->
        <div class="group bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div class="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500 pointer-events-none">
            <svg class="w-24 h-24 text-amber-500" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
          </div>
          <div class="flex items-center gap-4 mb-4 relative z-10">
            <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0 border border-amber-500/20 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <span class="text-2xl">📋</span>
            </div>
            <div>
              <p class="text-sm font-bold text-dark/50">Postulaciones</p>
            </div>
          </div>
          <div class="relative z-10">
            <p class="text-4xl font-extrabold text-heading">{{ stats.pending }}</p>
            <p class="text-sm font-medium text-dark/60 mt-1 flex items-center gap-1.5">
              <span class="text-amber-500 font-bold">{{ stats.total }}</span> en total
            </p>
          </div>
        </div>

        <!-- Conversión -->
        <div class="group bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div class="flex items-center gap-4 mb-4 relative z-10">
            <div class="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 border border-blue-500/20 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <span class="text-2xl">💚</span>
            </div>
            <div>
              <p class="text-sm font-bold text-dark/50">Conversión</p>
            </div>
          </div>
          <div class="relative z-10">
            <p class="text-4xl font-extrabold text-heading">{{ stats.conversionRate }}%</p>
            <p class="text-sm font-medium text-dark/60 mt-1 flex items-center gap-1.5">
              <svg class="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              {{ stats.completed }} adopciones
            </p>
          </div>
        </div>

        <!-- Alertas -->
        <div class="group bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div class="flex items-center gap-4 mb-4 relative z-10">
            <div class="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <span class="text-2xl">📣</span>
            </div>
            <div>
              <p class="text-sm font-bold text-dark/50">Alertas Activas</p>
            </div>
          </div>
          <div class="relative z-10">
            <p class="text-4xl font-extrabold text-heading">{{ stats.activeAlerts }}</p>
            <p class="text-sm font-medium text-dark/60 mt-1 flex items-center gap-1.5">
              <span class="text-emerald-500 font-bold">{{ stats.alertResolutionRate }}%</span> resueltas
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Actividad Reciente -->
    <div>
      <h2 class="text-xl font-extrabold text-heading mb-5">Actividad Reciente</h2>
      <div class="bg-white rounded-3xl border border-black/5 shadow-sm p-6 sm:p-8">
        <div v-if="recentActivity.length === 0" class="text-center py-12">
          <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-bold text-heading">Todo tranquilo</h3>
          <p class="text-dark/50 text-sm mt-1">Aún no hay actividad registrada en tu refugio.</p>
        </div>

        <div v-else class="relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-muted before:to-transparent">
          <div
            v-for="(item, index) in recentActivity"
            :key="item.id"
            class="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
          >
            <!-- Timeline Icon -->
            <div :class="['flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10', item.color]">
              <span class="text-sm">{{ item.icon }}</span>
            </div>
            
            <!-- Content Card -->
            <div class="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl bg-cream/30 border border-black/5 mb-6 group-hover:border-olive/30 group-hover:bg-olive/5 transition-all shadow-sm">
              <div class="flex items-center justify-between mb-1">
                <p class="text-sm font-bold text-heading">{{ item.text }}</p>
                <time class="text-xs font-bold text-dark/40 bg-white px-2 py-0.5 rounded-full border border-black/5 shrink-0">{{ formatRelativeTime(item.date) }}</time>
              </div>
              <p v-if="item.meta" class="text-sm text-dark/60 font-medium">{{ item.meta }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
