<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const acceptTerms = ref(false)
const error = ref('')
const isLoading = ref(false)

const passwordsMatch = computed(() => password.value === confirmPassword.value)

function validate() {
  if (!name.value || !email.value || !password.value || !confirmPassword.value) {
    error.value = 'Todos los campos son obligatorios.'
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = 'Ingresa un correo electrónico válido.'
    return false
  }
  if (password.value.length < 6) {
    error.value = 'La contraseña debe tener al menos 6 caracteres.'
    return false
  }
  if (!passwordsMatch.value) {
    error.value = 'Las contraseñas no coinciden.'
    return false
  }
  if (!acceptTerms.value) {
    error.value = 'Debes aceptar los términos de servicio.'
    return false
  }
  return true
}

async function handleSubmit() {
  error.value = ''
  if (!validate()) return

  isLoading.value = true
  try {
    await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
      confirmPassword: confirmPassword.value,
    })
    router.push('/')
  } catch (e) {
    error.value = e.message || 'Ocurrió un error al registrarte. Intenta de nuevo.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta flex items-center justify-center p-4 md:p-6 overflow-hidden relative">
    <div
      class="absolute top-[272px] -left-12 w-48 h-48 bg-green-light rounded-full blur-[40px] opacity-30 hidden md:block"
    />
    <div
      class="absolute bottom-8 right-8 w-32 h-32 bg-peach rounded-full blur-[32px] opacity-40 hidden md:block"
    />

    <div
      class="w-full max-w-[1152px] bg-card-bg rounded-[32px] shadow-card grid md:grid-cols-2 overflow-hidden relative z-10"
    >
      <div
        class="hidden md:block relative h-[918px] bg-cover bg-center"
        style="background-image: url('https://placehold.co/800x918/e5e2df/444840?text=+');"
      >
        <div
          class="absolute inset-0 bg-gradient-to-b from-olive/0 via-olive/0 to-olive/60"
        />

        <div class="absolute bottom-12 left-12 right-12">
          <div
            class="backdrop-blur-[6px] bg-white/10 border border-white/20 rounded-xl px-8 py-8"
          >
            <p class="text-white text-xl italic leading-relaxed">
              &ldquo;Encontré a mi mejor amigo aquí. El
              <br>proceso fue cálido, humano y lleno de
              <br>amor.&rdquo;
            </p>
            <p class="mt-4 text-white/80 text-sm tracking-[1.4px] uppercase">
              Elena &amp; Bruno
            </p>
          </div>
        </div>
      </div>

      <div class="bg-white p-8 md:p-12 flex flex-col justify-center">
        <div class="w-full max-w-[448px] mx-auto">
          <header class="flex flex-col gap-2">
            <h1 class="text-heading text-2xl font-semibold">
              Únete a PatiPets
            </h1>
            <p class="text-dark text-sm">
              Forma parte de nuestra comunidad y ayuda a transformar vidas.
            </p>
          </header>

          <form class="mt-6 flex flex-col gap-4" @submit.prevent="handleSubmit">
            <div>
              <label class="text-dark text-sm font-medium">Nombre completo</label>
              <div class="relative mt-1.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="#74786f"
                  class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                >
                  <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493A1.23 1.23 0 0 0 4.5 16h11a1.23 1.23 0 0 0 1.035-1.507 11.959 11.959 0 0 0-14.07 0Z" />
                </svg>
                <input
                  v-model="name"
                  type="text"
                  placeholder="Tu nombre"
                  class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                >
              </div>
            </div>

            <div>
              <label class="text-dark text-sm font-medium">Correo electrónico</label>
              <div class="relative mt-1.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="#74786f"
                  class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                >
                  <path d="M3 4a2 2 0 0 0-2 2v1.161l8.441 4.221a1.25 1.25 0 0 0 1.118 0L19 7.161V6a2 2 0 0 0-2-2H3Z" />
                  <path d="m19 8.839-7.77 3.885a2.75 2.75 0 0 1-2.46 0L1 8.839V14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.839Z" />
                </svg>
                <input
                  v-model="email"
                  type="email"
                  placeholder="hola@ejemplo.com"
                  class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                >
              </div>
            </div>

            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="text-dark text-sm font-medium">Contraseña</label>
                <div class="relative mt-1.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="#74786f"
                    class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                  >
                    <path fill-rule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clip-rule="evenodd" />
                  </svg>
                  <input
                    v-model="password"
                    type="password"
                    placeholder="••••••••"
                    class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                  >
                </div>
              </div>

              <div>
                <label class="text-dark text-sm font-medium">Confirmar</label>
                <div class="relative mt-1.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="#74786f"
                    class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                  >
                    <path fill-rule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clip-rule="evenodd" />
                  </svg>
                  <input
                    v-model="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    class="w-full rounded-md border border-muted bg-white py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
                  >
                </div>
              </div>
            </div>

            <div class="flex items-start gap-3 pt-2">
              <input
                v-model="acceptTerms"
                type="checkbox"
                class="mt-0.5 w-5 h-5 border border-border-subtle rounded-[4px] text-olive accent-olive shrink-0"
              >
              <p class="text-sm leading-[17.5px]">
                <span class="text-dark">Acepto los </span>
                <router-link to="/terminos" class="text-olive">términos de servicio</router-link>
                <span class="text-dark"> y la </span>
                <router-link to="/privacidad" class="text-olive">política de privacidad</router-link>
                <span class="text-dark">.</span>
              </p>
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
              class="w-full bg-olive text-white font-medium text-base rounded-md py-3 px-6 transition-opacity duration-200 hover:opacity-90 disabled:opacity-60"
            >
              <template v-if="isLoading">
                <span class="flex items-center justify-center gap-2">
                  <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z" />
                  </svg>
                  Registrando…
                </span>
              </template>
              <template v-else>
                Registrarse
              </template>
            </button>
          </form>

          <footer class="mt-6 flex items-center justify-center gap-1">
            <span class="text-dark text-sm">¿Ya tienes cuenta?</span>
            <router-link
              to="/login"
              class="text-olive text-sm font-medium transition-opacity duration-200 hover:opacity-80"
            >
              Inicia sesión
            </router-link>
          </footer>
        </div>
      </div>
    </div>
  </main>
</template>
