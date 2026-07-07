<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { httpClient } from '@/infrastructure/api/httpClient'

const router = useRouter()
const route = useRoute()

const token = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const isLoading = ref(false)
const success = ref(false)

onMounted(() => {
  if (route.query.token) {
    token.value = route.query.token
  } else {
    error.value = 'Token de recuperación no encontrado. Por favor, solicita un nuevo enlace.'
  }
})

function validate() {
  if (!password.value || !confirmPassword.value) {
    error.value = 'Debes completar ambos campos.'
    return false
  }
  if (password.value.length < 6) {
    error.value = 'La contraseña debe tener al menos 6 caracteres.'
    return false
  }
  if (password.value !== confirmPassword.value) {
    error.value = 'Las contraseñas no coinciden.'
    return false
  }
  return true
}

async function handleSubmit() {
  error.value = ''
  if (!token.value) {
    error.value = 'Token inválido.'
    return
  }
  if (!validate()) return

  isLoading.value = true
  try {
    await httpClient.post('/auth/restablecer', {
      token: token.value,
      password: password.value
    })
    success.value = true
    setTimeout(() => {
      router.push('/login')
    }, 3000)
  } catch (e) {
    error.value = e.message || 'Error al restablecer la contraseña. Es posible que el enlace haya expirado.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta flex items-center justify-center p-4">
    <div class="w-full max-w-[448px]">
      <div class="bg-white border border-border-subtle/20 rounded-xl shadow-modal p-8 md:p-12">
        <template v-if="!success">
          <h1 class="text-heading text-2xl font-semibold">Nueva contraseña</h1>
          <p class="text-dark text-sm mt-2">Ingresa tu nueva contraseña para acceder a tu cuenta.</p>

          <form class="mt-6 flex flex-col gap-6" @submit.prevent="handleSubmit">
            <div class="flex flex-col gap-2">
              <label class="text-dark text-sm font-medium">Nueva contraseña</label>
              <div class="relative">
                <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <input
                  v-model="password"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                >
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <label class="text-dark text-sm font-medium">Confirmar contraseña</label>
              <div class="relative">
                <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <input
                  v-model="confirmPassword"
                  type="password"
                  placeholder="Repite tu nueva contraseña"
                  class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                >
              </div>
            </div>

            <p v-if="error" class="text-red-600 text-sm font-medium">{{ error }}</p>

            <button
              type="submit"
              :disabled="isLoading || !token"
              class="w-full bg-olive text-white font-medium text-base rounded-md py-3 px-6 flex items-center justify-center gap-2 transition-opacity duration-200 hover:opacity-90 disabled:opacity-60"
            >
              <svg v-if="isLoading" class="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Restablecer contraseña
            </button>
          </form>
        </template>

        <template v-else>
          <div class="flex flex-col items-center text-center py-4">
            <div class="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <svg class="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 class="text-heading text-xl font-semibold">¡Contraseña restablecida!</h2>
            <p class="text-dark text-sm mt-2 max-w-xs">
              Tu contraseña se ha cambiado correctamente. Te redirigiremos al inicio de sesión en unos segundos...
            </p>
            <router-link
              to="/login"
              class="mt-6 text-olive text-sm font-medium hover:opacity-80"
            >
              Ir ahora
            </router-link>
          </div>
        </template>
      </div>
    </div>
  </main>
</template>
