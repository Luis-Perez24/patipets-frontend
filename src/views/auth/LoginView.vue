<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const error = ref('')
const isLoading = ref(false)

function validate() {
  if (!email.value || !password.value) {
    error.value = 'Todos los campos son obligatorios.'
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
    await auth.login({
      name: email.value.split('@')[0],
      email: email.value,
      password: password.value,
    })
    if (auth.user?.roles?.includes('ADMIN')) {
      router.push('/panel-admin')
    } else {
      router.push(route.query.redirect || '/')
    }
  } catch {
    error.value = 'Credenciales inválidas. Intenta de nuevo.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta flex items-center justify-center p-4">
    <div class="w-full max-w-[1024px] grid md:grid-cols-2 gap-8 items-center">
      <div class="hidden md:block relative h-[604px]">
        <div
          class="absolute -top-10 -left-10 w-64 h-64 bg-green-light rounded-full blur-[32px] opacity-40"
        />

        <div class="relative z-10 flex flex-col gap-8 px-8">
          <h1 class="text-[56px] font-bold leading-[56px]">
            <span class="text-heading">Bienvenido a<br></span>
            <span class="text-olive">PatiPets</span>
          </h1>

          <p class="text-dark text-lg">
            Accede a tu cuenta o regístrate.
          </p>
        </div>
      </div>

      <div class="w-full max-w-[448px] mx-auto">
        <div class="bg-white border border-border-subtle/20 rounded-xl shadow-modal p-8 md:p-12">
          <h2 class="text-heading text-2xl font-semibold">
            Iniciar sesión
          </h2>

          <form class="mt-6 flex flex-col gap-6" @submit.prevent="handleSubmit">
            <div class="flex flex-col gap-2">
              <label class="text-dark text-sm font-medium">Correo electrónico</label>
              <div class="relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="#74786f"
                  class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                >
                  <path
                    d="M3 4a2 2 0 0 0-2 2v1.161l8.441 4.221a1.25 1.25 0 0 0 1.118 0L19 7.161V6a2 2 0 0 0-2-2H3Z"
                  />
                  <path
                    d="m19 8.839-7.77 3.885a2.75 2.75 0 0 1-2.46 0L1 8.839V14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.839Z"
                  />
                </svg>
                <input
                  v-model="email"
                  type="email"
                  placeholder="hola@ejemplo.com"
                  class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                >
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <label class="text-dark text-sm font-medium">Contraseña</label>
                <router-link
                  to="/recuperar"
                  class="text-olive text-xs transition-opacity duration-200 hover:opacity-80"
                >
                  ¿Olvidó su contraseña?
                </router-link>
              </div>
              <div class="relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="#74786f"
                  class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                >
                  <path
                    fill-rule="evenodd"
                    d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
                    clip-rule="evenodd"
                  />
                </svg>
                <input
                  v-model="password"
                  type="password"
                  placeholder="••••••••"
                  class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                >
              </div>
            </div>

            <p
              v-if="error"
              class="text-red-600 text-sm font-medium"
            >
              {{ error }}
            </p>

            <button
              type="submit"
              :disabled="isLoading"
              class="w-full bg-olive text-white font-medium text-base rounded-md py-3 px-6 flex items-center justify-center gap-2 transition-opacity duration-200 hover:opacity-90 disabled:opacity-60"
            >
              <template v-if="isLoading">
                <svg
                  class="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z" />
                </svg>
                Iniciando sesión…
              </template>
              <template v-else>
                Iniciar sesión
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  class="w-3 h-3"
                >
                  <path
                    fill-rule="evenodd"
                    d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                    clip-rule="evenodd"
                  />
                </svg>
              </template>
            </button>
          </form>

          <div class="mt-6 flex items-center justify-center gap-1">
            <span class="text-dark text-sm">¿No tiene cuenta?</span>
            <router-link
              to="/registro"
              class="text-olive text-sm font-medium transition-opacity duration-200 hover:opacity-80"
            >
              Créese una cuenta
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
