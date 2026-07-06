<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { useAuthStore } from '@/stores/auth'
import { RequestShelterUseCase } from '@/application/use-cases/shelter/RequestShelterUseCase'
import { useRepositories } from '@/composables/useRepositories'
import { getRegiones, getComunasByRegion } from '@/utils/comunas'

const router = useRouter()
const auth = useAuthStore()
const { shelter: repo } = useRepositories()
const useCase = new RequestShelterUseCase(repo)

const regiones = getRegiones()

const form = ref({
  nombre: '',
  descripcion: '',
  direccion: '',
  region: '',
  comuna: '',
  capacidad: '',
  email: '',
  numeroContacto: '',
})

const error = ref('')
const submitting = ref(false)
const fotoPreview = ref(null)
const fotoFile = ref(null)
const hasPendingRequest = ref(false)
const checkingStatus = ref(true)

const comunas = computed(() => getComunasByRegion(form.value.region))

onMounted(async () => {
  try {
    const requests = await repo.getMyRequests()
    hasPendingRequest.value = Array.isArray(requests) && requests.some(r => r.status === 'pendiente' || r.estado === 'pendiente' || r.estado === 'PENDIENTE')
  } catch (e) {
    hasPendingRequest.value = false
  } finally {
    checkingStatus.value = false
  }
})

function onFotoSelected(e) {
  const file = e.target.files?.[0]
  if (!file) return
  fotoFile.value = file
  const reader = new FileReader()
  reader.onload = (ev) => {
    fotoPreview.value = ev.target.result
  }
  reader.readAsDataURL(file)
}

async function onSubmit() {
  if (hasPendingRequest.value) return
  error.value = ''
  submitting.value = true
  try {
    await useCase.execute({
      userId: auth.user.id,
      userName: auth.user.name || '',
      nombre: form.value.nombre,
      descripcion: form.value.descripcion,
      direccion: form.value.direccion,
      region: form.value.region,
      comuna: form.value.comuna,
      capacidad: Number(form.value.capacidad),
      email: form.value.email,
      numeroContacto: form.value.numeroContacto,
      archivo: fotoFile.value,
    })
    router.push('/solicitud-enviada')
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-2xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <router-link to="/perfil" class="inline-flex items-center gap-1 text-sm text-dark/60 hover:text-olive transition-colors mb-6">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Volver al perfil
      </router-link>

      <div class="bg-white rounded-xl border border-muted shadow-modal p-8">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-full bg-olive/15 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
            </svg>
          </div>
          <div>
            <h1 class="text-xl font-bold text-heading">Solicitar registro de refugio</h1>
            <p class="text-sm text-dark/60">Completa el formulario para solicitar una cuenta oficial en PatiPets</p>
          </div>
        </div>

        <div v-if="error" class="bg-red-50 text-red-700 text-sm rounded-md p-4 mb-6 border border-red-200">
          {{ error }}
        </div>

        <div v-if="hasPendingRequest" class="bg-amber-50 text-amber-800 text-sm rounded-md p-4 mb-6 border border-amber-200">
          <p class="font-semibold">Ya tienes una solicitud de refugio en revisión.</p>
          <p class="mt-1 text-amber-700">No puedes enviar una nueva solicitud hasta que la anterior sea aprobada o rechazada. Revisa el estado en tu perfil.</p>
          <router-link to="/perfil" class="inline-block mt-3 text-sm font-semibold text-amber-900 hover:underline">
            Ir a mi perfil
          </router-link>
        </div>

        <form v-else-if="!checkingStatus" @submit.prevent="onSubmit" class="space-y-5">
          <div>
            <label class="block text-sm font-semibold text-heading mb-1">Foto del refugio</label>
            <div class="flex items-center gap-4">
              <div v-if="fotoPreview" class="w-20 h-20 rounded-lg overflow-hidden border border-muted shrink-0">
                <img :src="fotoPreview" alt="Preview" class="w-full h-full object-cover" />
              </div>
              <label class="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-muted text-sm font-medium text-dark cursor-pointer hover:bg-muted transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                </svg>
                {{ fotoPreview ? 'Cambiar foto' : 'Subir foto' }}
                <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onFotoSelected">
              </label>
            </div>
            <p class="text-xs text-dark/40 mt-1">JPG, PNG o WebP · Máx 5 MB</p>
          </div>

          <div>
            <label class="block text-sm font-semibold text-heading mb-1">Nombre del refugio</label>
            <input
              v-model="form.nombre"
              type="text"
              placeholder="Ej: Patita Feliz"
              class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-heading mb-1">Descripción</label>
            <textarea
              v-model="form.descripcion"
              rows="3"
              placeholder="Cuéntanos sobre la misión de tu refugio..."
              class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-heading mb-1">Dirección</label>
            <input
              v-model="form.direccion"
              type="text"
              placeholder="Ej: Av. Alemania 123, Temuco"
              class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
            />
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-heading mb-1">Región</label>
              <select
                v-model="form.region"
                class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none"
                @change="form.comuna = ''"
              >
                <option value="" disabled>Selecciona una región</option>
                <option v-for="r in regiones" :key="r" :value="r">{{ r }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-semibold text-heading mb-1">Comuna</label>
              <select
                v-model="form.comuna"
                :disabled="!form.region"
                class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none disabled:opacity-50"
              >
                <option value="" disabled>Selecciona una comuna</option>
                <option v-for="c in comunas" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-heading mb-1">Capacidad de animales</label>
            <input
              v-model="form.capacidad"
              type="number"
              min="1"
              placeholder="Ej: 50"
              class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
            />
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Correo electrónico</label>
              <input
                v-model="form.email"
                type="email"
                placeholder="Ej: refugio@correo.cl"
                class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
              />
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Número de contacto</label>
              <input
                v-model="form.numeroContacto"
                type="tel"
                placeholder="Ej: +56 9 1234 5678"
                class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
              />
            </div>
          </div>

          <div class="flex items-center gap-3 pt-2">
            <button
              type="submit"
              :disabled="submitting"
              class="bg-olive text-white font-medium text-sm rounded-md px-6 py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <AppSpinner v-if="submitting" size="sm" class="mr-2" />
              {{ submitting ? 'Enviando...' : 'Enviar solicitud' }}
            </button>
            <router-link
              to="/perfil"
              class="text-sm text-dark/60 hover:text-dark transition-colors"
            >
              Cancelar
            </router-link>
          </div>
        </form>
      </div>
    </div>
  </main>
</template>
