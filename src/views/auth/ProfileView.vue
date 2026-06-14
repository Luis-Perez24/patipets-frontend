<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ProfileRepository } from '@/infrastructure/repositories/ProfileRepository'
import { GetProfileUseCase } from '@/application/use-cases/profile/GetProfileUseCase'
import UserInfoCard from '@/components/profile/UserInfoCard.vue'
import RoleActivationCards from '@/components/profile/RoleActivationCards.vue'
import MyApplications from '@/components/adoption/MyApplications.vue'

const auth = useAuthStore()
const repo = new ProfileRepository()
const useCase = new GetProfileUseCase(repo)

const profile = ref(null)
const loading = ref(true)

onMounted(async () => {
  try {
    profile.value = await useCase.execute(auth.user?.id || '1')
  } catch {
    // fallback silencioso
  } finally {
    loading.value = false
  }
})

function onActivate(roleKey) {
  profile.value.roles.push(roleKey)
  alert(`Te has inscrito como ${roleKey === 'voluntario' ? 'Voluntario' : 'Padrino'}. Esta funcionalidad se completará próximamente.`)
}

function onRequestShelter() {
  alert('Solicitud de registro de refugio enviada. Recibirás una respuesta pronto.')
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-5xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <div v-if="loading" class="flex items-center justify-center py-32">
        <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
      </div>

      <template v-else-if="profile">
        <div class="grid lg:grid-cols-3 gap-8">
          <div>
            <UserInfoCard :profile="profile" />
          </div>

          <div class="lg:col-span-2 flex flex-col gap-8">
            <RoleActivationCards
              :active-roles="profile.roles"
              @activate="onActivate"
              @request-shelter="onRequestShelter"
            />
          </div>
        </div>

        <div class="mt-10">
          <MyApplications />
        </div>
      </template>
    </div>
  </main>
</template>
