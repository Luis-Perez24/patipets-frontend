<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { GetProfileUseCase } from '@/application/use-cases/profile/GetProfileUseCase'
import { UpdateProfileUseCase } from '@/application/use-cases/profile/UpdateProfileUseCase'
import { UpdatePasswordUseCase } from '@/application/use-cases/profile/UpdatePasswordUseCase'
import { DeleteAccountUseCase } from '@/application/use-cases/profile/DeleteAccountUseCase'
import { useRepositories } from '@/composables/useRepositories'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import AppAvatar from '@/components/ui/AppAvatar.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import { getRegiones, getComunasByRegion } from '@/utils/comunas'

const router = useRouter()
const auth = useAuthStore()
const { profile: repo } = useRepositories()
const getUseCase = new GetProfileUseCase(repo)
const updateUseCase = new UpdateProfileUseCase(repo)
const updatePasswordUseCase = new UpdatePasswordUseCase(repo)
const deleteUseCase = new DeleteAccountUseCase(repo)

const regiones = getRegiones()

const initial = ref(null)
const loading = ref(true)
const saving = ref(false)
const uploadingPhoto = ref(false)
const error = ref('')
const success = ref(false)

const name = ref('')
const email = ref('')
const phone = ref('')
const region = ref('')
const comuna = ref('')
const direccion = ref('')
const bio = ref('')
const avatarPreview = ref(null)
const avatarFile = ref(null)

const comunas = computed(() => getComunasByRegion(region.value))

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const passwordError = ref('')

const showDeleteModal = ref(false)
const deleteError = ref('')
const deleting = ref(false)

onMounted(async () => {
  try {
    const profile = await getUseCase.execute(auth.user.id)
    initial.value = profile
    name.value = profile.name
    email.value = profile.email
    phone.value = profile.phone
    region.value = profile.region
    comuna.value = profile.comuna
    direccion.value = profile.direccion
    bio.value = profile.bio
    avatarPreview.value = profile.avatar
  } catch {
    error.value = 'Error al cargar el perfil.'
  } finally {
    loading.value = false
  }
})

function onFileSelected(e) {
  const file = e.target.files?.[0]
  if (!file) return
  avatarFile.value = file
  const reader = new FileReader()
  reader.onload = (ev) => {
    avatarPreview.value = ev.target.result
  }
  reader.readAsDataURL(file)
}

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
    await updateUseCase.execute(auth.user.id, {
      name: name.value.trim(),
      email: email.value.trim(),
      phone: phone.value.trim(),
      region: region.value,
      comuna: comuna.value,
      direccion: direccion.value.trim(),
      bio: bio.value.trim(),
    })

    auth.user.name = name.value.trim()
    auth.user.email = email.value.trim()
    auth.user.phone = phone.value.trim()
    auth.user.region = region.value
    auth.user.comuna = comuna.value
    auth.user.direccion = direccion.value.trim()
    auth.user.bio = bio.value.trim()

    if (avatarFile.value) {
      uploadingPhoto.value = true
      const fotoUrl = await repo.uploadPhoto(avatarFile.value)
      if (fotoUrl) {
        auth.user.avatar = fotoUrl
      }
      uploadingPhoto.value = false
    }

    success.value = true
  } catch (e) {
    error.value = e.message
  } finally {
    saving.value = false
    uploadingPhoto.value = false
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
    await updatePasswordUseCase.execute(auth.user.id, currentPassword.value, newPassword.value)
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    passwordError.value = ''
  } catch (e) {
    passwordError.value = e.message
  }
}

async function handleDeleteAccount() {
  deleting.value = true
  deleteError.value = ''
  try {
    await deleteUseCase.execute(auth.user.id)
    await auth.logout()
    showDeleteModal.value = false
    router.push('/')
  } catch (e) {
    deleteError.value = e.message || 'Error al eliminar la cuenta.'
  } finally {
    deleting.value = false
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
        <AppSpinner size="lg" />
      </div>

      <template v-else>
        <div class="bg-white rounded-xl border border-muted p-6 md:p-8 flex flex-col gap-6">
          <h2 class="text-lg font-bold text-heading">Foto de perfil</h2>

          <div class="flex items-center gap-6">
            <AppAvatar
              :src="avatarPreview"
              :initials="initial?.initials"
              alt="Foto de perfil"
              size="xl"
              class="bg-olive/20 text-olive"
            />
            <div>
              <label class="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-muted text-sm font-medium text-dark cursor-pointer hover:bg-muted transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                </svg>
                Subir foto
                <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onFileSelected">
              </label>
              <p class="text-xs text-dark/40 mt-1">JPG, PNG o WebP · Máx 5 MB</p>
            </div>
          </div>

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
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Región</label>
              <select v-model="region" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none" @change="comuna = ''">
                <option value="" disabled>Selecciona</option>
                <option v-for="r in regiones" :key="r" :value="r">{{ r }}</option>
              </select>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Comuna</label>
              <select v-model="comuna" :disabled="!region" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none disabled:opacity-50">
                <option value="" disabled>Selecciona</option>
                <option v-for="c in comunas" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-dark">Dirección</label>
            <input v-model="direccion" class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow">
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
              :disabled="saving || uploadingPhoto"
              class="px-6 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60 flex items-center gap-2"
              @click="handleSave"
            >
              <svg v-if="saving || uploadingPhoto" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              {{ uploadingPhoto ? 'Subiendo foto...' : 'Guardar cambios' }}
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

        <div class="mt-8 bg-red-50/50 rounded-xl border border-red-200 p-6 md:p-8 flex flex-col gap-6">
          <div>
            <h2 class="text-lg font-bold text-red-700">Zona de peligro</h2>
            <p class="text-sm text-red-900/70 mt-1">
              Una vez que elimines tu cuenta, no hay vuelta atrás. Por favor, asegúrate bien.
            </p>
          </div>

          <div class="flex">
            <button
              class="px-6 py-2 rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
              @click="showDeleteModal = true"
            >
              Eliminar mi cuenta permanentemente
            </button>
          </div>
        </div>
      </template>
    </div>

    <ConfirmModal
      :show="showDeleteModal"
      title="¿Eliminar cuenta?"
      message="Esta acción es irreversible. Se eliminarán todos tus datos, postulaciones y apadrinamientos. ¿Estás seguro de continuar?"
      confirm-text="Sí, eliminar mi cuenta"
      :danger="true"
      :loading="deleting"
      @confirm="handleDeleteAccount"
      @cancel="showDeleteModal = false"
    />
  </main>
</template>
