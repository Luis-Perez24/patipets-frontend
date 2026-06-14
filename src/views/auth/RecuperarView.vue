<script setup>
import { ref } from 'vue'
import { httpClient } from '@/infrastructure/api/httpClient'

const email = ref('')
const sent = ref(false)
const error = ref('')
const isLoading = ref(false)

function validate() {
  if (!email.value) {
    error.value = 'Ingresa tu correo electrónico.'
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = 'Ingresa un correo electrónico válido.'
    return false
  }
  return true
}

async function handleSubmit() {
  error.value = ''
  if (!validate()) return

  isLoading.value = true
  try {
    await httpClient.post('/auth/recuperar', { email: email.value })
  } catch (e) {
    console.warn('Error al solicitar recuperación:', e)
  } finally {
    isLoading.value = false
    sent.value = true
  }
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta flex items-center justify-center p-4">
    <div class="w-full max-w-[448px]">
      <div class="bg-white border border-border-subtle/20 rounded-xl shadow-modal p-8 md:p-12">
        <template v-if="!sent">
          <h1 class="text-heading text-2xl font-semibold">Recuperar contraseña</h1>
          <p class="text-dark text-sm mt-2">Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.</p>

          <form class="mt-6 flex flex-col gap-6" @submit.prevent="handleSubmit">
            <div class="flex flex-col gap-2">
              <label class="text-dark text-sm font-medium">Correo electrónico</label>
              <div class="relative">
                <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <input
                  v-model="email"
                  type="email"
                  placeholder="hola@ejemplo.com"
                  class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                >
              </div>
            </div>

            <p v-if="error" class="text-red-600 text-sm font-medium">{{ error }}</p>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full bg-olive text-white font-medium text-base rounded-md py-3 px-6 flex items-center justify-center gap-2 transition-opacity duration-200 hover:opacity-90 disabled:opacity-60"
            >
              <svg v-if="isLoading" class="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Enviar enlace
            </button>
          </form>

          <div class="mt-6 text-center">
            <router-link to="/login" class="text-olive text-sm font-medium hover:opacity-80">
              Volver a iniciar sesión
            </router-link>
          </div>
        </template>

        <template v-else>
          <div class="flex flex-col items-center text-center py-4">
            <div class="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <svg class="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 class="text-heading text-xl font-semibold">Revisa tu correo</h2>
            <p class="text-dark text-sm mt-2 max-w-xs">
              Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.
            </p>
            <router-link
              to="/login"
              class="mt-6 text-olive text-sm font-medium hover:opacity-80"
            >
              Volver a iniciar sesión
            </router-link>
          </div>
        </template>
      </div>
    </div>
  </main>
</template>
