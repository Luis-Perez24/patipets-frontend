<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import AppAvatar from '@/components/ui/AppAvatar.vue'
import { useAuthStore } from '@/stores/auth'
import { GetProfileUseCase } from '@/application/use-cases/profile/GetProfileUseCase'
import { GetProfileActivitiesUseCase } from '@/application/use-cases/profile/GetProfileActivitiesUseCase'
import { useRepositories } from '@/composables/useRepositories'
import UserInfoCard from '@/components/profile/UserInfoCard.vue'
import RoleActivationCards from '@/components/profile/RoleActivationCards.vue'
import MyApplications from '@/components/adoption/MyApplications.vue'
import MyShelterRequests from '@/components/shelter/MyShelterRequests.vue'
import MisApadrinamientos from '@/components/sponsorship/MisApadrinamientos.vue'
import MisVoluntariados from '@/components/volunteer/MisVoluntariados.vue'
import ActivityTimeline from '@/components/profile/ActivityTimeline.vue'
import { triggerGlobalRefresh, globalRefreshTrigger } from '@/utils/events'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const { profile: repo } = useRepositories()
const useCase = new GetProfileUseCase(repo)
const getProfileActivities = new GetProfileActivitiesUseCase(repo)

const profile = ref(null)
const loading = ref(true)
const activities = ref([])
const error = ref('')

async function loadProfile() {
  try {
    profile.value = await useCase.execute(auth.user?.id)
    activities.value = await getProfileActivities.execute()

    if (route.query.tab && visibleTabs.value.find(t => t.key === route.query.tab)) {
      activeTab.value = route.query.tab
    }
    if (route.query.rolRequerido) {
      showRoleBanner.value = true
    }
  } catch (e) {
    error.value = e.message || 'Error al cargar perfil.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadProfile()
})

watch(globalRefreshTrigger, () => {
  if (!loading.value) {
    loadProfile()
  }
})

const activeTab = ref('shelter')
const tabs = [
  { key: 'shelter', label: 'Mis Solicitudes de Refugio' },
  { key: 'adoption', label: 'Mis Postulaciones' },
  { key: 'sponsorship', label: 'Mis Apadrinamientos' },
  { key: 'volunteer', label: 'Mis Voluntariados' },
  { key: 'activity', label: 'Actividad Reciente' },
]

const visibleTabs = computed(() => {
  const roles = auth.user?.roles || []
  return tabs.filter(tab => {
    if (tab.key === 'sponsorship') return roles.includes('PADRINO')
    if (tab.key === 'volunteer') return roles.some(r => r === 'PADRINO' || r === 'VOLUNTARIO')
    return true
  })
})

watch(visibleTabs, (newTabs) => {
  if (!newTabs.find(t => t.key === activeTab.value)) {
    activeTab.value = newTabs[0]?.key || 'shelter'
  }
}, { immediate: true })

watch(activeTab, () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
})

const activationError = ref('')
const showRoleBanner = ref(false)

async function onActivate(roleKey) {
  activationError.value = ''
  try {
    await auth.activarRol(roleKey)
    if (profile.value && auth.user?.roles) {
      profile.value.roles = [...auth.user.roles]
    }
  } catch (e) {
    activationError.value = e.message || 'Error al activar rol.'
    return
  }
  if (roleKey === 'VOLUNTARIO') {
    router.push('/voluntariado')
  } else if (roleKey === 'REFUGIO') {
    const id = profile.value?.shelterId
    if (id) {
      router.push(`/panel-refugio/${id}`)
    } else {
      router.push('/perfil')
    }
  } else {
    router.push('/catalogo')
  }
}

function onRequestShelter() {
  router.push('/solicitar-refugio')
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-5xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <div v-if="loading" class="flex items-center justify-center py-32">
        <AppSpinner size="lg" />
      </div>

      <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center">
        {{ error }}
      </div>

      <template v-else-if="profile">
        <div
          v-if="!profile.bio || !profile.avatar"
          class="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3"
        >
          <svg class="w-5 h-5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <div class="flex-1">
            <p class="text-sm font-semibold text-amber-800">Perfil incompleto</p>
            <p class="text-xs text-amber-700">Agrega una foto de perfil y una biografía para completar tu perfil.</p>
          </div>
          <router-link
            to="/perfil/editar"
            class="text-sm font-semibold text-amber-800 hover:text-amber-900 underline shrink-0"
          >
            Completar
          </router-link>
        </div>

        <div class="grid lg:grid-cols-3 gap-8">
          <div>
            <UserInfoCard :profile="profile" />
          </div>

          <div class="lg:col-span-2 flex flex-col gap-8">
            <router-link
              to="/perfil/editar"
              class="flex items-center gap-3 bg-white rounded-2xl border border-black/5 p-4 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
            >
              <AppAvatar
                :src="profile.avatar"
                :initials="profile.initials"
                :alt="profile.name"
                size="sm"
                class="bg-muted text-dark/60"
              />
              <div class="flex-1">
                <p class="font-semibold text-heading text-sm">Editar perfil</p>
                <p class="text-xs text-dark/50">Actualiza tu información personal y contraseña</p>
              </div>
              <svg class="w-4 h-4 text-dark/30 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </router-link>

            <p v-if="activationError" class="text-red-600 text-xs">{{ activationError }}</p>

            <div
              v-if="showRoleBanner && route.query.rolRequerido"
              class="bg-olive/10 border border-olive/20 rounded-lg px-4 py-2.5 flex items-start gap-3"
            >
              <p class="text-sm text-olive/80 flex-1">
                {{ route.query.rolRequerido === 'CIUDADANO'
                  ? 'Para adoptar necesitas tener activo el rol Ciudadano. Actívalo o cambia a él abajo para continuar con tu solicitud de adopción.'
                  : 'Para apadrinar necesitas tener activo el rol Padrino. Actívalo abajo para continuar.'
                }}
              </p>
              <button @click="showRoleBanner = false" class="text-olive/60 hover:text-olive/80 shrink-0">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <RoleActivationCards
              :active-roles="profile.roles"
              :shelter-id="profile.shelterId"
              @activate="onActivate"
              @request-shelter="onRequestShelter"
            />
          </div>
        </div>

        <div class="mt-10">
          <div class="flex overflow-x-auto gap-2 mb-8 no-scrollbar pb-2">
            <button
              v-for="tab in visibleTabs"
              :key="tab.key"
              @click="activeTab = tab.key"
              class="whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 shrink-0"
              :class="activeTab === tab.key
                ? 'bg-olive text-white shadow-md'
                : 'bg-white text-dark/60 hover:bg-white hover:text-dark border border-black/5'"
            >
              {{ tab.label }}
            </button>
          </div>

          <KeepAlive>
            <MyShelterRequests v-if="activeTab === 'shelter'" key="shelter" />
            <MyApplications v-else-if="activeTab === 'adoption'" key="adoption" />
            <MisApadrinamientos v-else-if="activeTab === 'sponsorship'" :user-id="auth.user.id" key="sponsorship" />
            <MisVoluntariados v-else-if="activeTab === 'volunteer'" :user-id="auth.user.id" key="volunteer" />
            <ActivityTimeline v-else-if="activeTab === 'activity'" :activities="activities" key="activity" />
          </KeepAlive>
        </div>
      </template>
    </div>
  </main>
</template>
