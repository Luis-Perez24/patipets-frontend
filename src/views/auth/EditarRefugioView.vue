<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { GetShelterByIdUseCase } from '@/application/use-cases/shelter/GetShelterByIdUseCase'
import { UpdateShelterUseCase } from '@/application/use-cases/shelter/UpdateShelterUseCase'
import { useRepositories } from '@/composables/useRepositories'
import { getRegiones, getComunasByRegion } from '@/utils/comunas'

const route = useRoute()
const router = useRouter()
const { shelter: repo } = useRepositories()
const getUseCase = new GetShelterByIdUseCase(repo)
const updateUseCase = new UpdateShelterUseCase(repo)

const shelterId = computed(() => route.params.shelterId)

const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref(false)

const regiones = getRegiones()

const nombre = ref('')
const descripcion = ref('')
const direccion = ref('')
const region = ref('')
const comuna = ref('')
const capacidad = ref('')
const email = ref('')
const numeroContacto = ref('')
const fotoPreview = ref(null)
const fotoFile = ref(null)
const currentFotoUrl = ref(null)

const comunas = computed(() => getComunasByRegion(region.value))

onMounted(async () => {
  try {
    const refugio = await getUseCase.execute(shelterId.value)
    if (!refugio) {
      error.value = 'No se pudo cargar la información del refugio.'
      return
    }
    nombre.value = refugio.name || ''
    descripcion.value = refugio.description || ''
    direccion.value = refugio.address || ''
    region.value = refugio.region || ''
    comuna.value = refugio.comuna || ''
    capacidad.value = refugio.capacity || ''
    email.value = refugio.email || ''
    numeroContacto.value = refugio.phone || ''
    fotoPreview.value = refugio.photo || null
    currentFotoUrl.value = refugio.photo || null
  } catch (e) {
    error.value = e.message || 'Error al cargar el refugio.'
  } finally {
    loading.value = false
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

function removeFoto() {
  fotoFile.value = null
  fotoPreview.value = currentFotoUrl.value
}

async function handleSubmit() {
  error.value = ''
  success.value = false

  if (!nombre.value.trim() || nombre.value.trim().length < 3) {
    error.value = 'El nombre debe tener al menos 3 caracteres.'
    return
  }
  if (!direccion.value.trim()) {
    error.value = 'La dirección es obligatoria.'
    return
  }
  if (!region.value) {
    error.value = 'Selecciona una región.'
    return
  }
  if (!comuna.value) {
    error.value = 'Selecciona una comuna.'
    return
  }
  if (!capacidad.value || Number(capacidad.value) < 1) {
    error.value = 'La capacidad debe ser al menos 1.'
    return
  }
  if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    error.value = 'Ingresa un correo electrónico válido.'
    return
  }
  if (!numeroContacto.value.trim()) {
    error.value = 'El número de contacto es obligatorio.'
    return
  }

  saving.value = true
  try {
    await updateUseCase.execute(shelterId.value, {
      nombre: nombre.value.trim(),
      descripcion: descripcion.value.trim(),
      direccion: direccion.value.trim(),
      region: region.value,
      comuna: comuna.value,
      capacidad: Number(capacidad.value),
      email: email.value.trim(),
      numeroContacto: numeroContacto.value.trim(),
      archivo: fotoFile.value,
    })
    success.value = true
    setTimeout(() => {
      router.push(`/panel-refugio/${shelterId.value}`)
    }, 800)
  } catch (e) {
    error.value = e.message || 'Error al actualizar el refugio.'
  } finally {
    saving.value = false
  }
}

function handleCancel() {
  router.push(`/panel-refugio/${shelterId.value}`)
}
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <div class="max-w-3xl mx-auto px-4 md:px-8 py-8 lg:py-12">
      <div class="flex items-center gap-3 mb-8">
        <button
          type="button"
          class="text-dark/50 hover:text-dark"
          aria-label="Volver"
          @click="handleCancel"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-2xl font-bold text-heading">Editar refugio</h1>
      </div>

      <div v-if="loading" class="flex items-center justify-center py-32">
        <AppSpinner size="lg" />
      </div>

      <div
        v-else-if="error && !nombre"
        class="bg-red-50 text-red-700 rounded-xl p-4 text-sm text-center"
      >
        {{ error }}
      </div>

      <template v-else>
        <div class="bg-white rounded-xl border border-muted p-6 md:p-8 flex flex-col gap-6">
          <div class="flex flex-col gap-2">
            <h2 class="text-lg font-bold text-heading">Foto del refugio</h2>
            <div class="flex items-center gap-6">
              <div class="w-24 h-24 rounded-xl overflow-hidden border border-muted bg-muted/30 shrink-0 flex items-center justify-center">
                <img
                  v-if="fotoPreview"
                  :src="fotoPreview"
                  alt="Foto del refugio"
                  class="w-full h-full object-cover"
                />
                <span v-else class="text-dark/30 text-2xl font-bold">?</span>
              </div>
              <div class="flex flex-col gap-2">
                <label class="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-muted text-sm font-medium text-dark cursor-pointer hover:bg-muted transition-colors w-fit">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                  </svg>
                  {{ fotoFile ? 'Cambiar foto' : 'Subir foto' }}
                  <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onFotoSelected">
                </label>
                <button
                  v-if="fotoFile"
                  type="button"
                  class="text-xs text-dark/60 hover:text-dark w-fit"
                  @click="removeFoto"
                >
                  Descartar cambio
                </button>
                <p class="text-xs text-dark/40">JPG, PNG o WebP · Máx 10 MB</p>
              </div>
            </div>
          </div>

          <h2 class="text-lg font-bold text-heading -mb-2">Información del refugio</h2>

          <div>
            <label class="text-xs font-semibold text-dark">Nombre del refugio <span class="text-red-500">*</span></label>
            <input
              v-model="nombre"
              type="text"
              placeholder="Ej: Patita Feliz"
              class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
            />
          </div>

          <div>
            <label class="text-xs font-semibold text-dark">Descripción</label>
            <textarea
              v-model="descripcion"
              rows="3"
              placeholder="Cuéntanos sobre la misión de tu refugio..."
              class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow resize-none"
            />
          </div>

          <div>
            <label class="text-xs font-semibold text-dark">Dirección <span class="text-red-500">*</span></label>
            <input
              v-model="direccion"
              type="text"
              placeholder="Ej: Av. Alemania 123, Temuco"
              class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
            />
            <p class="text-xs text-dark/40 mt-1">Si cambias la dirección, actualizaremos tu ubicación en el mapa.</p>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="text-xs font-semibold text-dark">Región <span class="text-red-500">*</span></label>
              <select
                v-model="region"
                class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none"
                @change="comuna = ''"
              >
                <option value="" disabled>Selecciona una región</option>
                <option v-for="r in regiones" :key="r" :value="r">{{ r }}</option>
              </select>
            </div>
            <div>
              <label class="text-xs font-semibold text-dark">Comuna <span class="text-red-500">*</span></label>
              <select
                v-model="comuna"
                :disabled="!region"
                class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none disabled:opacity-50"
              >
                <option value="" disabled>Selecciona una comuna</option>
                <option v-for="c in comunas" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
          </div>

          <div>
            <label class="text-xs font-semibold text-dark">Capacidad de animales <span class="text-red-500">*</span></label>
            <input
              v-model="capacidad"
              type="number"
              min="1"
              placeholder="Ej: 50"
              class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
            />
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="text-xs font-semibold text-dark">Correo electrónico <span class="text-red-500">*</span></label>
              <input
                v-model="email"
                type="email"
                placeholder="Ej: refugio@correo.cl"
                class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
              />
            </div>
            <div>
              <label class="text-xs font-semibold text-dark">Número de contacto <span class="text-red-500">*</span></label>
              <input
                v-model="numeroContacto"
                type="tel"
                placeholder="Ej: +56 9 1234 5678"
                class="mt-1.5 w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
              />
            </div>
          </div>

          <div v-if="success" class="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
            <svg class="w-5 h-5 text-green-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p class="font-semibold text-green-800 text-sm">Refugio actualizado correctamente</p>
              <p class="text-green-700 text-xs mt-0.5">Redirigiendo al panel…</p>
            </div>
          </div>

          <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>

          <div class="flex gap-3 justify-end pt-2">
            <button
              type="button"
              :disabled="saving"
              class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover disabled:opacity-50"
              @click="handleCancel"
            >
              Cancelar
            </button>
            <button
              type="button"
              :disabled="saving"
              class="px-6 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60 flex items-center gap-2"
              @click="handleSubmit"
            >
              <AppSpinner v-if="saving" size="sm" />
              {{ saving ? 'Guardando…' : 'Guardar cambios' }}
            </button>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>
