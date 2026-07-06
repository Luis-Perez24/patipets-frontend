import { ref } from 'vue'
import { defineStore } from 'pinia'
import { GetNotificacionesUseCase } from '@/application/use-cases/notificacion/GetNotificacionesUseCase'
import { GetUnreadNotificacionesCountUseCase } from '@/application/use-cases/notificacion/GetUnreadNotificacionesCountUseCase'
import { MarkNotificacionAsReadUseCase } from '@/application/use-cases/notificacion/MarkNotificacionAsReadUseCase'
import { MarkAllNotificacionesAsReadUseCase } from '@/application/use-cases/notificacion/MarkAllNotificacionesAsReadUseCase'
import { useRepositories } from '@/composables/useRepositories'

const { notificacion: notificacionRepo } = useRepositories()
const getNotificacionesUseCase = new GetNotificacionesUseCase(notificacionRepo)
const getUnreadCountUseCase = new GetUnreadNotificacionesCountUseCase(notificacionRepo)
const markAsReadUseCase = new MarkNotificacionAsReadUseCase(notificacionRepo)
const markAllAsReadUseCase = new MarkAllNotificacionesAsReadUseCase(notificacionRepo)

export const useNotificacionesStore = defineStore('notificaciones', () => {
  const items = ref([])
  const unreadCount = ref(0)
  const loading = ref(false)
  const error = ref('')

  async function fetchNotificaciones(page = 0, size = 10) {
    loading.value = true
    error.value = ''
    try {
      items.value = await getNotificacionesUseCase.execute(page, size)
    } catch (e) {
      error.value = e.message || 'Error al cargar notificaciones.'
    } finally {
      loading.value = false
    }
  }

  async function fetchUnreadCount() {
    try {
      unreadCount.value = await getUnreadCountUseCase.execute()
    } catch {
      // el conteo no es crítico: si falla, se mantiene el último valor conocido
    }
  }

  async function markAsRead(id) {
    const updated = await markAsReadUseCase.execute(id)
    const index = items.value.findIndex(n => n.id === id)
    if (index !== -1) items.value[index] = updated
    if (unreadCount.value > 0) unreadCount.value -= 1
  }

  async function markAllAsRead() {
    await markAllAsReadUseCase.execute()
    items.value = items.value.map(n => ({ ...n, leida: true }))
    unreadCount.value = 0
  }

  return { items, unreadCount, loading, error, fetchNotificaciones, fetchUnreadCount, markAsRead, markAllAsRead }
})
