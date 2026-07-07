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
      color: 'bg-olive/10 text-olive',
    })),
    ...props.applications.map(p => ({
      type: 'application',
      id: 'p' + p.id,
      date: p.createdAt || null,
      text: `Postulación para ${p.animalName}`,
      meta: `por ${p.userName}`,
      color: 'bg-amber-50 text-amber-700',
    })),
    ...props.alerts.filter(a => a.status === 'resuelta' || a.status === 'resolved').map(a => ({
      type: 'alert',
      id: 'l' + a.id,
      date: a.updatedAt || a.createdAt || null,
      text: `Alerta resuelta: ${a.title}`,
      meta: '',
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
        <div class="group bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-12 h-12 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0 border border-olive/20 group-hover:bg-olive group-hover:text-white transition-colors">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg>
            </div>
            <div>
              <p class="text-sm font-bold text-dark/50">Total Animales</p>
            </div>
          </div>
          <div>
            <p class="text-4xl font-extrabold text-heading">{{ animals.length }}</p>
            <p class="text-sm font-medium text-dark/60 mt-1 flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              {{ stats.available }} disponibles
            </p>
          </div>
        </div>

        <!-- Postulaciones -->
        <div class="group bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0 border border-amber-500/20 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <div>
              <p class="text-sm font-bold text-dark/50">Postulaciones</p>
            </div>
          </div>
          <div>
            <p class="text-4xl font-extrabold text-heading">{{ stats.pending }}</p>
            <p class="text-sm font-medium text-dark/60 mt-1 flex items-center gap-1.5">
              <span class="text-amber-500 font-bold">{{ stats.total }}</span> en total
            </p>
          </div>
        </div>

        <!-- Conversión -->
        <div class="group bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 border border-blue-500/20 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <div>
              <p class="text-sm font-bold text-dark/50">Conversión</p>
            </div>
          </div>
          <div>
            <p class="text-4xl font-extrabold text-heading">{{ stats.conversionRate }}%</p>
            <p class="text-sm font-medium text-dark/60 mt-1 flex items-center gap-1.5">
              <svg class="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
              {{ stats.completed }} adopciones
            </p>
          </div>
        </div>

        <!-- Alertas -->
        <div class="group bg-white rounded-2xl border border-black/5 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </div>
            <div>
              <p class="text-sm font-bold text-dark/50">Alertas Activas</p>
            </div>
          </div>
          <div>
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
      
      <div v-if="recentActivity.length === 0" class="bg-white rounded-3xl border border-black/5 shadow-sm p-12 text-center">
        <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 class="text-lg font-bold text-heading">Todo tranquilo</h3>
        <p class="text-dark/50 text-sm mt-1">Aún no hay actividad registrada en tu refugio.</p>
      </div>

      <div v-else class="bg-white rounded-3xl border border-black/5 shadow-sm overflow-hidden">
        <div class="divide-y divide-black/5">
          <div
            v-for="(item, index) in recentActivity"
            :key="item.id"
            class="p-5 flex items-start gap-4 hover:bg-cream/10 transition-colors"
          >
            <div :class="['w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-sm', item.color.replace('text-', 'bg-').replace('text-blue', 'bg-blue').replace('text-emerald', 'bg-emerald').replace('text-amber', 'bg-amber').replace('text-purple', 'bg-purple') + '/10', item.color.replace('text-', 'border-').replace('text-blue', 'border-blue').replace('text-emerald', 'border-emerald').replace('text-amber', 'border-amber').replace('text-purple', 'border-purple') + '/20', item.color]">
              <svg v-if="item.type === 'animal'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg>
              <svg v-else-if="item.type === 'application'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              <svg v-else-if="item.type === 'alert'" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-4 mb-1">
                <p class="text-sm font-bold text-heading">{{ item.text }}</p>
                <time class="text-xs font-bold text-dark/40 shrink-0">{{ formatRelativeTime(item.date) }}</time>
              </div>
              <p v-if="item.meta" class="text-sm font-medium text-dark/60">{{ item.meta }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
