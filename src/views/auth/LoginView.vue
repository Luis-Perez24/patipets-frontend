<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { isValidEmail } from '@/utils/validation'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const emailError = ref('')
const passwordError = ref('')
const formError = ref('')
const isLoading = ref(false)

function validateEmailField() {
  if (!email.value) {
    emailError.value = 'El correo es obligatorio.'
  } else if (!isValidEmail(email.value)) {
    emailError.value = 'Ingresa un correo electrónico válido.'
  } else {
    emailError.value = ''
  }
}

function validatePasswordField() {
  passwordError.value = password.value ? '' : 'La contraseña es obligatoria.'
}

function validate() {
  validateEmailField()
  validatePasswordField()
  return !emailError.value && !passwordError.value
}

async function handleSubmit() {
  formError.value = ''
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
    formError.value = 'Credenciales inválidas. Intenta de nuevo.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta flex items-center justify-center p-4">
    <div class="w-full max-w-[1024px] grid md:grid-cols-2 gap-8 items-center">
      <Transition appear name="fade-up-in">
        <div class="hidden md:block relative h-[604px]">
          <div
            class="absolute -top-10 -left-10 w-64 h-64 bg-green-light rounded-full blur-[32px] opacity-40 animate-blob-float"
          />
          <div
            class="absolute bottom-16 left-40 w-40 h-40 bg-peach rounded-full blur-[28px] opacity-40 animate-blob-float"
            style="animation-duration: 11s; animation-delay: -3s;"
          />

          <svg
            aria-hidden="true"
            class="absolute top-6 right-10 w-10 h-10 text-olive/10 animate-paw-float"
            style="animation-delay: 0s;"
            viewBox="0 0 24 24" fill="currentColor"
          >
            <ellipse cx="12" cy="16" rx="6" ry="5" />
            <ellipse cx="5" cy="8" rx="2.4" ry="3" />
            <ellipse cx="10.5" cy="4.5" rx="2.4" ry="3" />
            <ellipse cx="15.5" cy="4.5" rx="2.4" ry="3" transform="rotate(10 15.5 4.5)" />
            <ellipse cx="19" cy="8" rx="2.4" ry="3" transform="rotate(20 19 8)" />
          </svg>
          <svg
            aria-hidden="true"
            class="absolute bottom-28 right-24 w-6 h-6 text-olive/10 animate-paw-float"
            style="animation-duration: 7.5s; animation-delay: -2s;"
            viewBox="0 0 24 24" fill="currentColor"
          >
            <ellipse cx="12" cy="16" rx="6" ry="5" />
            <ellipse cx="5" cy="8" rx="2.4" ry="3" />
            <ellipse cx="10.5" cy="4.5" rx="2.4" ry="3" />
            <ellipse cx="15.5" cy="4.5" rx="2.4" ry="3" transform="rotate(10 15.5 4.5)" />
            <ellipse cx="19" cy="8" rx="2.4" ry="3" transform="rotate(20 19 8)" />
          </svg>

          <div class="relative z-10 flex flex-col gap-8 px-8">
            <h1 class="font-display text-[56px] font-semibold leading-[56px] -tracking-[0.02em]">
              <span class="text-heading block animate-fade-up" style="animation-delay: 80ms;">Bienvenido a</span>
              <span class="text-olive italic inline-block animate-word-pop" style="animation-delay: 340ms;">PatiPets</span>
            </h1>

            <p class="text-dark text-lg animate-fade-up" style="animation-delay: 260ms;">
              Accede a tu cuenta o regístrate.
            </p>
          </div>
        </div>
      </Transition>

      <Transition appear name="fade-up-in-delayed">
        <div class="w-full max-w-[448px] mx-auto relative">
          <div
            aria-hidden="true"
            class="absolute -inset-4 bg-olive/10 rounded-[2rem] blur-2xl animate-glow-pulse"
          />

          <div class="relative bg-white border border-border-subtle/20 rounded-xl shadow-modal p-8 md:p-12">
            <h2 class="text-heading text-2xl font-semibold">
              Iniciar sesión
            </h2>

            <form class="mt-6 flex flex-col gap-6" @submit.prevent="handleSubmit" novalidate>
              <AppInput
                v-model="email"
                type="email"
                label="Correo electrónico"
                placeholder="hola@ejemplo.com"
                :error="emailError"
                @blur="validateEmailField"
              >
                <template #icon>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-full h-full">
                    <path d="M3 4a2 2 0 0 0-2 2v1.161l8.441 4.221a1.25 1.25 0 0 0 1.118 0L19 7.161V6a2 2 0 0 0-2-2H3Z" />
                    <path d="m19 8.839-7.77 3.885a2.75 2.75 0 0 1-2.46 0L1 8.839V14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.839Z" />
                  </svg>
                </template>
              </AppInput>

              <AppInput
                v-model="password"
                type="password"
                label="Contraseña"
                placeholder="••••••••"
                :error="passwordError"
                @blur="validatePasswordField"
              >
                <template #icon>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-full h-full">
                    <path fill-rule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clip-rule="evenodd" />
                  </svg>
                </template>
                <template #label-action>
                  <router-link
                    to="/recuperar"
                    class="text-olive text-xs transition-opacity duration-200 hover:opacity-80"
                  >
                    ¿Olvidó su contraseña?
                  </router-link>
                </template>
              </AppInput>

              <Transition name="field-error">
                <p v-if="formError" class="text-red-600 text-sm font-medium">
                  {{ formError }}
                </p>
              </Transition>

              <AppButton type="submit" :loading="isLoading" class="w-full group">
                Iniciar sesión
                <template #icon-right>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3 h-3 transition-transform duration-300 ease-brand group-hover:translate-x-1">
                    <path fill-rule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clip-rule="evenodd" />
                  </svg>
                </template>
              </AppButton>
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
      </Transition>
    </div>
  </main>
</template>

<style scoped>
.fade-up-in-enter-active,
.fade-up-in-delayed-enter-active {
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.fade-up-in-delayed-enter-active {
  transition-delay: 120ms;
}
.fade-up-in-enter-from,
.fade-up-in-delayed-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.fade-up-in-delayed-enter-from {
  transform: translateY(12px) scale(0.97);
}

.field-error-enter-active,
.field-error-leave-active {
  transition: all 0.15s ease;
}
.field-error-enter-from,
.field-error-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
