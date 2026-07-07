<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificacionesStore } from '@/stores/notificaciones'
import AppAvatar from '@/components/ui/AppAvatar.vue'

const POLL_INTERVAL_MS = 60000

const auth = useAuthStore()
const notificaciones = useNotificacionesStore()
const router = useRouter()
const isMenuOpen = ref(false)
const showNotif = ref(false)
let pollHandle = null

const isRefugio = computed(() => auth.user?.roles?.includes('REFUGIO'))
const panelRefugioUrl = computed(() => {
  const id = auth.user?.shelterId
  return id ? `/panel-refugio/${id}` : '/perfil'
})

async function handleLogout() {
  await auth.logout()
  closeMenu()
  router.push('/').catch(() => {})
}

async function toggleNotif() {
  showNotif.value = !showNotif.value
  if (showNotif.value) {
    await notificaciones.fetchNotificaciones()
  }
}

async function handleMarcarLeida(notificacion) {
  if (notificacion.leida) return
  try {
    await notificaciones.markAsRead(notificacion.id)
  } catch {
    // si falla, la notificación queda como estaba; el usuario puede reintentar
  }
}

async function handleMarcarTodasLeidas() {
  try {
    await notificaciones.markAllAsRead()
  } catch {
    // ignorar
  }
}

function handleClickNotificacion(n) {
  if (!n.leida) handleMarcarLeida(n)
  if (n.tipo === 'CAMBIO_ESTADO_SOLICITUD') {
    router.push('/perfil?tab=adoption')
  } else if (n.tipo === 'CAMBIO_ESTADO_REFUGIO') {
    auth.restoreSession()
    router.push('/perfil?tab=shelter')
  } else if (n.tipo === 'ALERTA_URGENTE') {
    if (n.entidadRelacionadaId) {
      router.push('/refugio/' + n.entidadRelacionadaId)
    } else {
      router.push('/voluntariado')
    }
  } else if (n.tipo === 'INSCRIPCION_VOLUNTARIADO_CANCELADA' || n.tipo === 'INSCRIPCION_VOLUNTARIADO_ACEPTADA' || n.tipo === 'INSCRIPCION_VOLUNTARIADO_RECHAZADA') {
    router.push('/perfil?tab=volunteer')
  } else if (n.tipo === 'APADRINAMIENTO_CANCELADO_POR_REFUGIO' || n.tipo === 'APADRINAMIENTO_CANCELADO_POR_PADRINO') {
    router.push('/perfil?tab=sponsorship')
  }
  showNotif.value = false
}

function startPolling() {
  notificaciones.fetchUnreadCount()
  pollHandle = setInterval(() => notificaciones.fetchUnreadCount(), POLL_INTERVAL_MS)
}

function stopPolling() {
  if (pollHandle) {
    clearInterval(pollHandle)
    pollHandle = null
  }
}

import { triggerGlobalRefresh, globalRefreshTrigger } from '@/utils/events'

watch(() => auth.isAuthenticated, (isAuth) => {
  if (isAuth) {
    startPolling()
  } else {
    stopPolling()
    showNotif.value = false
  }
})

watch(globalRefreshTrigger, () => {
  if (auth.isAuthenticated) {
    notificaciones.fetchUnreadCount()
  }
})

onMounted(() => {
  if (auth.isAuthenticated) startPolling()
})

onUnmounted(stopPolling)

const links = [
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/refugios', label: 'Refugios' },
  { to: '/acerca', label: 'Acerca de' },
]

const mobileLinks = [
  { to: '/', label: 'Inicio' },
  ...links,
]

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu() {
  isMenuOpen.value = false
}
</script>

<template>
  <nav class="bg-cream/85 backdrop-blur-md h-20 flex items-center px-4 md:px-8 sticky top-0 z-50 border-b border-olive/10 shadow-sm transition-all duration-300">
    <div class="max-w-7xl w-full mx-auto flex items-center justify-between">
      <router-link
        to="/"
        class="font-jakarta text-olive text-2xl font-bold tracking-tight"
        @click="closeMenu"
      >
        PatiPets
      </router-link>

      <div class="hidden md:flex items-center gap-6">
        <router-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="font-jakarta text-dark text-base font-semibold transition-colors duration-200 hover:text-olive"
          active-class="text-olive"
        >
          {{ link.label }}
        </router-link>
      </div>

      <div v-if="auth.isAuthenticated" class="hidden md:flex items-center gap-4">
        <div class="relative">
          <button class="relative" aria-label="Notificaciones" @click="toggleNotif">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              class="w-5 h-5 transition-colors"
              :class="notificaciones.unreadCount > 0 ? 'text-olive animate-heartbeat' : 'text-dark'"
            >
              <path
                d="M10 2a6 6 0 0 0-6 6v3.586l-.707.707A1 1 0 0 0 4 14h12a1 1 0 0 0 .707-1.707L16 11.586V8a6 6 0 0 0-6-6Z"
              />
              <path
                d="M10 18a3 3 0 0 1-3-3h6a3 3 0 0 1-3 3Z"
              />
            </svg>
            <span
              v-if="notificaciones.unreadCount > 0"
              class="absolute -top-0.5 -right-0.5 w-2 h-2 bg-brown rounded-full"
            />
          </button>

          <transition
            enter-active-class="transition-all duration-150 ease-out"
            enter-from-class="opacity-0 -translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-100 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-1"
          >
            <div
              v-if="showNotif"
              class="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl border border-muted shadow-lg overflow-hidden"
            >
              <div v-if="notificaciones.loading" class="p-4 text-center">
                <p class="text-sm text-dark/60">Cargando…</p>
              </div>
              <div v-else-if="notificaciones.items.length === 0" class="p-4 text-center">
                <p class="text-sm text-dark/60">No tienes notificaciones aún.</p>
              </div>
              <template v-else>
                <div class="flex items-center justify-between px-3 py-2 border-b border-muted bg-cream/30">
                  <span class="text-xs text-dark/60">{{ notificaciones.unreadCount }} sin leer</span>
                  <button
                    v-if="notificaciones.unreadCount > 0"
                    class="text-xs text-olive font-semibold hover:underline"
                    @click="handleMarcarTodasLeidas"
                  >
                    Marcar todas como leídas
                  </button>
                </div>
                <ul class="max-h-96 overflow-y-auto divide-y divide-muted">
                <li
                  v-for="n in notificaciones.items"
                  :key="n.id"
                  class="p-3 flex flex-col gap-1 cursor-pointer transition-colors hover:bg-cream"
                  :class="{ 'bg-cream/60': !n.leida }"
                  @click="handleClickNotificacion(n)"
                >
                  <div class="flex items-start justify-between gap-2">
                    <p class="text-sm font-semibold text-heading">{{ n.titulo }}</p>
                    <span v-if="!n.leida" class="w-1.5 h-1.5 mt-1.5 rounded-full bg-brown shrink-0" />
                  </div>
                  <p class="text-xs text-dark/70 leading-snug">{{ n.mensaje }}</p>
                  <p class="text-[11px] text-dark/40">{{ n.formattedDate }}</p>
                </li>
              </ul>
              </template>
            </div>
          </transition>
        </div>

        <router-link
          v-if="auth.user?.roles?.includes('ADMIN')"
          to="/panel-admin"
          class="text-sm font-semibold text-olive hover:underline"
        >
          Admin
        </router-link>
        <router-link
          v-if="isRefugio"
          :to="panelRefugioUrl"
          class="text-sm font-semibold text-olive hover:underline"
        >
          Mi Refugio
        </router-link>
        <router-link
          v-if="auth.user?.roles?.includes('VOLUNTARIO')"
          to="/voluntariado"
          class="text-sm font-semibold text-olive hover:underline"
        >
          Mis Compromisos
        </router-link>
        <router-link
          v-if="auth.user?.roles?.includes('PADRINO')"
          to="/perfil"
          class="text-sm font-semibold text-olive hover:underline"
        >
          Mi Apadrinamiento
        </router-link>

        <button
          @click="handleLogout"
          class="text-sm font-semibold text-dark/60 hover:text-dark transition-colors"
        >
          Cerrar sesión
        </button>

        <div class="pl-4">
          <router-link to="/perfil">
            <AppAvatar
              :src="auth.user?.avatar"
              :initials="auth.initials"
              :alt="auth.user?.name"
              size="xs"
              class="bg-muted text-dark"
            />
          </router-link>
        </div>
      </div>

      <div v-else class="hidden md:flex items-center gap-4">
        <router-link
          to="/login"
          class="font-jakarta text-olive text-base font-semibold px-4 py-2"
        >
          Iniciar sesión
        </router-link>
        <router-link
          to="/registro"
          class="font-jakarta bg-olive text-white text-base font-semibold px-6 py-2 rounded-xl shadow-md transition-all duration-300 hover:bg-olive/90 hover:shadow-lg active:scale-95"
        >
          Comenzar
        </router-link>
      </div>

      <button
        class="md:hidden flex flex-col gap-1.5 p-2"
        @click="toggleMenu"
        aria-label="Abrir menú"
      >
        <span
          class="block h-0.5 w-6 bg-dark rounded transition-transform duration-200"
          :class="{ 'rotate-45 translate-y-2': isMenuOpen }"
        />
        <span
          class="block h-0.5 w-6 bg-dark rounded transition-opacity duration-200"
          :class="{ 'opacity-0': isMenuOpen }"
        />
        <span
          class="block h-0.5 w-6 bg-dark rounded transition-transform duration-200"
          :class="{ '-rotate-45 -translate-y-2': isMenuOpen }"
        />
      </button>
    </div>

    <transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="isMenuOpen"
        class="fixed left-0 right-0 top-20 bg-cream border-t border-gray-200 shadow-lg md:hidden"
      >
        <div class="flex flex-col p-6 gap-4">
          <router-link
            v-for="link in mobileLinks"
            :key="link.to"
            :to="link.to"
            class="font-jakarta text-dark text-lg font-semibold py-2 transition-colors duration-200 hover:text-olive"
            active-class="text-olive"
            @click="closeMenu"
          >
            {{ link.label }}
          </router-link>

          <hr class="border-gray-200 my-2">

          <template v-if="auth.isAuthenticated">
            <div class="flex items-center gap-3 py-2">
              <AppAvatar
                :src="auth.user?.avatar"
                :initials="auth.initials"
                :alt="auth.user?.name"
                size="sm"
                class="bg-muted text-dark"
              />
              <div>
                <p class="font-jakarta text-dark font-semibold">{{ auth.user?.name || 'Usuario' }}</p>
                <p class="font-jakarta text-dark text-sm opacity-60">Ver perfil</p>
              </div>
            </div>
            <router-link
              v-if="auth.user?.roles?.includes('ADMIN')"
              to="/panel-admin"
              class="font-jakarta text-olive text-lg font-semibold py-2 block"
              @click="closeMenu"
            >
              Panel Admin
            </router-link>
            <router-link
              v-if="isRefugio"
              :to="panelRefugioUrl"
              class="font-jakarta text-olive text-lg font-semibold py-2 block"
              @click="closeMenu"
            >
              Mi Refugio
            </router-link>
            <router-link
              v-if="auth.user?.roles?.includes('VOLUNTARIO')"
              to="/voluntariado"
              class="font-jakarta text-olive text-lg font-semibold py-2 block"
              @click="closeMenu"
            >
              Mis Compromisos
            </router-link>
            <router-link
              v-if="auth.user?.roles?.includes('PADRINO')"
              to="/perfil"
              class="font-jakarta text-olive text-lg font-semibold py-2 block"
              @click="closeMenu"
            >
              Mi Apadrinamiento
            </router-link>
            <button
              class="font-jakarta text-dark text-lg font-semibold py-2 text-left"
              @click="handleLogout"
            >
              Cerrar sesión
            </button>
          </template>

          <template v-else>
            <router-link
              to="/login"
              class="font-jakarta text-olive text-lg font-semibold py-2"
              @click="closeMenu"
            >
              Iniciar sesión
            </router-link>
            <router-link
              to="/registro"
              class="font-jakarta bg-olive text-white text-lg font-semibold px-6 py-3 rounded-xl text-center shadow-md transition-all duration-300 hover:bg-olive/90 hover:shadow-lg active:scale-95"
              @click="closeMenu"
            >
              Comenzar
            </router-link>
          </template>
        </div>
      </div>
    </transition>
  </nav>
</template>
