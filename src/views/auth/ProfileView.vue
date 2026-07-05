<script setup>
import { ref, onMounted } from 'vue'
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

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const { profile: repo, shelter: shelterRepo } = useRepositories()
const useCase = new GetProfileUseCase(repo)
const getProfileActivities = new GetProfileActivitiesUseCase(repo)

const profile = ref(null)
const loading = ref(true)
const activities = ref([])
const error = ref('')
const panelShelterId = ref(null)

onMounted(async () => {
  try {
    profile.value = await useCase.execute(auth.user?.id)
    activities.value = await getProfileActivities.execute()

    if (route.query.tab && tabs.find(t => t.key === route.query.tab)) {
      activeTab.value = route.query.tab
    }

    if (auth.user?.roles?.includes('REFUGIO') && !profile.value?.shelterId) {
      try {
        const myRequests = await shelterRepo.getMyRequests()
        const approved = myRequests.find(r => r.status === 'aprobada')
        if (approved) {
          panelShelterId.value = approved.id
        }
      } catch {
        // no crítico
      }
    }
  } catch (e) {
    error.value = e.message || 'Error al cargar perfil.'
  } finally {
    loading.value = false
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

const activationError = ref('')

async function onActivate(roleKey) {
  activationError.value = ''
  try {
    await auth.activarRol(roleKey)
    if (profile.value) {
      profile.value.roles = [roleKey]
    }
  } catch (e) {
    activationError.value = e.message || 'Error al activar rol.'
    return
  }
  if (roleKey === 'VOLUNTARIO') {
    router.push('/voluntariado')
  } else if (roleKey === 'REFUGIO') {
    const id = profile.value?.shelterId || panelShelterId.value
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
              class="flex items-center gap-3 bg-white rounded-xl border border-muted p-4 hover:shadow-md transition-shadow"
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

            <RoleActivationCards
              :active-roles="profile.roles"
              :shelter-id="profile.shelterId || panelShelterId"
              @activate="onActivate"
              @request-shelter="onRequestShelter"
            />
          </div>
        </div>

        <router-link
          v-if="profile.shelterId || panelShelterId"
          :to="`/panel-refugio/${profile.shelterId || panelShelterId}`"
          class="block bg-white rounded-xl border border-muted p-5 hover:shadow-md transition-shadow"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
              <svg class="w-6 h-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
              </svg>
            </div>
            <div class="flex-1">
              <h4 class="font-bold text-heading">Panel de tu Refugio</h4>
              <p class="text-sm text-dark/60">Administra animales, revisa postulaciones y gestiona tu refugio.</p>
            </div>
            <svg class="w-5 h-5 text-dark/40 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </router-link>

        <div class="mt-10">
          <div class="flex overflow-x-auto gap-6 border-b border-muted mb-8 -mx-1 px-1">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              @click="activeTab = tab.key"
              class="whitespace-nowrap pb-3 text-sm font-medium transition-colors shrink-0"
              :class="activeTab === tab.key
                ? 'text-olive border-b-2 border-olive'
                : 'text-dark/50 hover:text-dark/80 border-b-2 border-transparent'"
            >
              {{ tab.label }}
            </button>
          </div>

          <div v-if="activeTab === 'shelter'">
            <MyShelterRequests />
          </div>
          <div v-else-if="activeTab === 'adoption'">
            <MyApplications />
          </div>
          <div v-else-if="activeTab === 'sponsorship'">
            <MisApadrinamientos :user-id="auth.user?.id || '1'" />
          </div>
          <div v-else-if="activeTab === 'volunteer'">
            <MisVoluntariados :user-id="auth.user?.id || '1'" />
          </div>
          <div v-else-if="activeTab === 'activity'">
            <ActivityTimeline :activities="activities" />
          </div>
        </div>
      </template>
    </div>
  </main>
</template>
