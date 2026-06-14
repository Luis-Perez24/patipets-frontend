<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { ProfileRepository } from '@/infrastructure/repositories/ProfileRepository'
import { GetProfileUseCase } from '@/application/use-cases/profile/GetProfileUseCase'
import { UpdateProfileUseCase } from '@/application/use-cases/profile/UpdateProfileUseCase'
import { UpdatePasswordUseCase } from '@/application/use-cases/profile/UpdatePasswordUseCase'

const auth = useAuthStore()
const repo = new ProfileRepository()
const getUseCase = new GetProfileUseCase(repo)
const updateUseCase = new UpdateProfileUseCase(repo)
const updatePasswordUseCase = new UpdatePasswordUseCase(repo)

const initial = ref(null)
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref(false)

const name = ref('')
const email = ref('')
const phone = ref('')
const location = ref('')
const bio = ref('')

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const passwordError = ref('')

onMounted(async () => {
  try {
    const profile = await getUseCase.execute(auth.user?.id || '1')
    initial.value = profile
    name.value = profile.name
    email.value = profile.email
    phone.value = profile.phone
    location.value = profile.location
    bio.value = profile.bio
  } catch {
    error.value = 'Error al cargar el perfil.'
  } finally {
    loading.value = false
  }
})

async function handleSave() {
  error.value = ''
  success.value = false

  if (!name.value.trim()) {
    error.value = 'El nombre es obligatorio.'
    return
  }
  if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = 'Ingresa un correo electrónico válido.'
    return
  }

  saving.value = true
  try {
    await updateUseCase.execute(auth.user?.id || '1', {
      name: name.value.trim(),
      email: email.value.trim(),
      phone: phone.value.trim(),
      location: location.value.trim(),
      bio: bio.value.trim(),
    })
    success.value = true
  } catch (e) {
    error.value = e.message
  } finally {
    saving.value = false
  }
}

async function handleChangePassword() {
  passwordError.value = ''

  if (!currentPassword.value) {
    passwordError.value = 'Ingresa tu contraseña actual.'
    return
  }
  if (!newPassword.value || newPassword.value.length < 6) {
    passwordError.value = 'La nueva contraseña debe tener al menos 6 caracteres.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = 'Las contraseñas no coinciden.'
    return
  }

  try {
    await updatePasswordUseCase.execute(auth.user?.id || '1', currentPassword.value, newPassword.value)
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    passwordError.value = ''
  } catch (e) {
    passwordError.value = e.message
  }
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta py-8 lg:py-12">
    <div class="max-w-3xl mx-auto px-4 md:px-8">
      <div class="flex items-center gap-3 mb-8">
        <router-link to="/perfil" class="text-dark/50 hover:text-dark">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </router-link>
        <h1 class="text-2xl font-bold text-heading">Editar perfil</h1>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-32">
        <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
      </div>

      <template v-else>
        <div class="bg-white rounded-xl border border-muted p-6 md:p-8 flex flex-col gap-6">
          <h2 class="text-lg font-bold text-heading">Información personal</h2>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Nombre</label>
              <input v-model="name" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Correo electrónico</label>
              <input v-model="email" type="email" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Teléfono</label>
              <input v-model="phone" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Ubicación</label>
              <input v-model="location" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Biografía</label>
            <textarea v-model="bio" rows="3" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none" />
          </div>

          <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>
          <p v-if="success" class="text-green-600 text-sm">Perfil actualizado correctamente.</p>

          <div class="flex gap-3 justify-end pt-2">
            <router-link to="/perfil" class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover">
              Cancelar
            </router-link>
            <button
              :disabled="saving"
              class="px-6 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60 flex items-center gap-2"
              @click="handleSave"
            >
              <svg v-if="saving" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Guardar cambios
            </button>
          </div>
        </div>

        <div class="mt-8 bg-white rounded-xl border border-muted p-6 md:p-8 flex flex-col gap-6">
          <h2 class="text-lg font-bold text-heading">Cambiar contraseña</h2>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Contraseña actual</label>
              <input v-model="currentPassword" type="password" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Nueva contraseña</label>
              <input v-model="newPassword" type="password" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
            </div>
          </div>

          <div class="flex flex-col gap-1.5 sm:max-w-xs">
            <label class="text-xs font-semibold text-dark">Confirmar nueva contraseña</label>
            <input v-model="confirmPassword" type="password" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
          </div>

          <p v-if="passwordError" class="text-red-600 text-sm">{{ passwordError }}</p>

          <div class="flex justify-end pt-2">
            <button
              class="px-6 py-2 rounded-md text-sm font-medium text-white bg-brown hover:opacity-90 transition-opacity"
              @click="handleChangePassword"
            >
              Actualizar contraseña
            </button>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>
