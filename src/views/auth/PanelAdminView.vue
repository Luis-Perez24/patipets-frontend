<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import AppAvatar from '@/components/ui/AppAvatar.vue'
import SolicitudesPendientesTab from '@/components/admin/SolicitudesPendientesTab.vue'
import DashboardTab from '@/components/admin/DashboardTab.vue'
import UsuariosTab from '@/components/admin/UsuariosTab.vue'
import SolicitudesAdopcionTab from '@/components/admin/SolicitudesAdopcionTab.vue'
import AnimalesAdminTab from '@/components/admin/AnimalesAdminTab.vue'
import RefugiosAdminTab from '@/components/admin/RefugiosAdminTab.vue'

const auth = useAuthStore()
const router = useRouter()

const activeTab = ref('dashboard')
const showUserMenu = ref(false)
const userMenuRef = ref(null)

function handleLogout() {
  auth.logout()
  router.push('/')
}

function toggleUserMenu() {
  showUserMenu.value = !showUserMenu.value
}

function onClickOutside(e) {
  if (userMenuRef.value && !userMenuRef.value.contains(e.target)) {
    showUserMenu.value = false
  }
}

onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))

function activeBg(key) {
  const map = {
    dashboard: 'bg-olive/10 text-olive font-semibold',
    solicitudes: 'bg-amber-50 text-amber-700 font-semibold',
    adopciones: 'bg-sky-50 text-sky-700 font-semibold',
    animales: 'bg-emerald-50 text-emerald-700 font-semibold',
    refugios: 'bg-amber-50 text-amber-700 font-semibold',
    usuarios: 'bg-indigo-50 text-indigo-700 font-semibold',
  }
  return map[key] || 'bg-olive/10 text-olive font-semibold'
}

function accentBorder(key) {
  const map = {
    dashboard: 'bg-olive',
    solicitudes: 'bg-amber-500',
    adopciones: 'bg-sky-500',
    animales: 'bg-emerald-500',
    refugios: 'bg-amber-500',
    usuarios: 'bg-indigo-500',
  }
  return map[key] || 'bg-olive'
}

function iconBg(key) {
  const map = {
    dashboard: 'bg-olive/15 text-olive',
    solicitudes: 'bg-amber-100 text-amber-700',
    adopciones: 'bg-sky-100 text-sky-700',
    animales: 'bg-emerald-100 text-emerald-700',
    refugios: 'bg-amber-100 text-amber-700',
    usuarios: 'bg-indigo-100 text-indigo-700',
  }
  return map[key] || 'bg-olive/15 text-olive'
}

const TABS = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Panel',
    icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"/></svg>',
  },
  {
    key: 'solicitudes',
    label: 'Solicitudes',
    shortLabel: 'Solic.',
    icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/></svg>',
  },
  {
    key: 'adopciones',
    label: 'Adopciones',
    shortLabel: 'Adop.',
    icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V2.75a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m10.598-9.75H14.25M5.904 18.5c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 0 1-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 9.953 4.167 9.5 5 9.5h1.053c.472 0 .745.556.5.96a8.958 8.958 0 0 0-1.302 4.665c0 1.194.232 2.333.654 3.375Z"/></svg>',
  },
  {
    key: 'animales',
    label: 'Animales',
    shortLabel: 'Anim.',
    icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z"/></svg>',
  },
  {
    key: 'refugios',
    label: 'Refugios',
    shortLabel: 'Refug.',
    icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3.5-6.75h1.5m-1.5 3h1.5m-1.5 3h1.5M6.75 21V7.5a2.25 2.25 0 0 1 2.25-2.25h6A2.25 2.25 0 0 1 17.25 7.5V21"/></svg>',
  },
  {
    key: 'usuarios',
    label: 'Usuarios',
    shortLabel: 'Usuarios',
    icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/></svg>',
  },
]
</script>

<template>
  <div class="h-screen bg-panel-bg overflow-hidden">
    <div class="flex h-full">
      <aside class="w-56 shrink-0 h-screen sticky top-0 bg-white border-r border-muted hidden lg:flex flex-col">
        <div class="p-5 border-b border-muted">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-olive flex items-center justify-center text-white text-sm font-bold">
              A
            </div>
            <div>
              <p class="text-sm font-bold text-heading">Panel Admin</p>
              <p class="text-xs text-dark/50">PatiPets</p>
            </div>
          </div>
        </div>

        <nav class="flex-1 p-3 flex flex-col gap-1">
          <button
            v-for="tab in TABS"
            :key="tab.key"
            :aria-current="activeTab === tab.key ? 'page' : undefined"
            :aria-label="tab.label"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative"
            :class="activeTab === tab.key
              ? activeBg(tab.key)
              : 'text-dark/70 hover:bg-muted/60 hover:text-dark'"
            @click="activeTab = tab.key"
          >
            <span v-if="activeTab === tab.key" class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full" :class="accentBorder(tab.key)" />
            <span
              :class="activeTab === tab.key ? iconBg(tab.key) : 'bg-transparent text-current'"
              class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors"
              v-html="tab.icon"
            />
            {{ tab.label }}
          </button>
        </nav>

        <div class="flex-1" />
      </aside>

      <main class="flex-1 min-w-0 overflow-y-auto">
        <div class="border-b border-muted">
          <div class="max-w-6xl mx-auto px-4 lg:px-8 py-4 flex items-center justify-between">
            <div>
              <h1 class="text-xl font-bold text-heading">Panel de Administración</h1>
              <p class="text-sm text-dark/50">Gestiona solicitudes de refugio y usuarios</p>
            </div>

            <div ref="userMenuRef" class="relative">
              <button
                class="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-muted/50 transition-colors text-sm"
                @click="toggleUserMenu"
              >
                <AppAvatar
                  :src="auth.user?.avatar"
                  :initials="auth.initials"
                  :alt="auth.user?.name"
                  size="xs"
                  class="bg-muted text-dark"
                />
                <span class="hidden sm:inline font-medium text-dark/80">{{ auth.user?.name }}</span>
                <svg class="w-4 h-4 text-dark/40" :class="showUserMenu ? 'rotate-180' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </button>

              <transition enter-active-class="transition duration-100 ease-out" enter-from-class="scale-95 opacity-0" leave-active-class="transition duration-75 ease-in" leave-to-class="scale-95 opacity-0">
                <div v-if="showUserMenu" class="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-modal border border-muted py-1 z-50">
                  <router-link
                    to="/perfil"
                    class="flex items-center gap-3 px-4 py-2.5 text-sm text-dark/80 hover:bg-muted/50 hover:text-dark transition-colors"
                    @click="showUserMenu = false"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                    </svg>
                    Ver perfil
                  </router-link>
                  <hr class="border-muted mx-2" />
                  <button
                    class="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    @click="handleLogout"
                  >
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              </transition>
            </div>
          </div>
        </div>

        <div class="max-w-6xl mx-auto px-4 lg:px-8 py-6">
          <div :key="activeTab" class="transition-opacity duration-150 opacity-100">
            <DashboardTab v-if="activeTab === 'dashboard'" />
            <SolicitudesPendientesTab v-if="activeTab === 'solicitudes'" />
            <SolicitudesAdopcionTab v-if="activeTab === 'adopciones'" />
            <AnimalesAdminTab v-if="activeTab === 'animales'" />
            <RefugiosAdminTab v-if="activeTab === 'refugios'" />
            <UsuariosTab v-if="activeTab === 'usuarios'" />
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
