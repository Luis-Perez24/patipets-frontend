<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { UpdateShelterUseCase } from '@/application/use-cases/shelter/UpdateShelterUseCase'
import { useRepositories } from '@/composables/useRepositories'
import { getRegiones, getComunasByRegion } from '@/utils/comunas'
import ShelterMapMini from '@/components/shelter/ShelterMapMini.vue'

const MAX_FOTO_MB = 5

const route = useRoute()
const router = useRouter()
const { shelter: repo } = useRepositories()
const updateUseCase = new UpdateShelterUseCase(repo)

const shelterId = computed(() => route.params.shelterId)

const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref(false)
const touched = ref({})

const regiones = getRegiones()

const initial = ref({})
const nombre = ref('')
const descripcion = ref('')
const direccion = ref('')
const region = ref('')
const comuna = ref('')
const capacidad = ref('')
const email = ref('')
const numeroContacto = ref('')
const manualCoords = ref(false)
const latitud = ref(null)
const longitud = ref(null)
const fotoPreview = ref(null)
const fotoFile = ref(null)
const currentFotoUrl = ref(null)
const fotoError = ref('')

const comunas = computed(() => getComunasByRegion(region.value))

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const errors = computed(() => {
  const e = {}
  if (touched.value.nombre) {
    if (!nombre.value.trim()) e.nombre = 'El nombre es obligatorio.'
    else if (nombre.value.trim().length < 3) e.nombre = 'Debe tener al menos 3 caracteres.'
  }
  if (touched.value.direccion && !direccion.value.trim()) e.direccion = 'La dirección es obligatoria.'
  if (touched.value.region && !region.value) e.region = 'Selecciona una región.'
  if (touched.value.comuna && !comuna.value) e.comuna = 'Selecciona una comuna.'
  if (touched.value.capacidad) {
    if (!capacidad.value || Number(capacidad.value) < 1) e.capacidad = 'La capacidad debe ser al menos 1.'
  }
  if (touched.value.email) {
    if (!email.value.trim()) e.email = 'El correo es obligatorio.'
    else if (!EMAIL_RE.test(email.value)) e.email = 'Ingresa un correo electrónico válido.'
  }
  if (touched.value.numeroContacto && !numeroContacto.value.trim()) e.numeroContacto = 'El número de contacto es obligatorio.'
  if (fotoError.value) e.foto = fotoError.value
  return e
})

const isDirty = computed(() => {
  return nombre.value !== (initial.value.nombre || '') ||
    descripcion.value !== (initial.value.descripcion || '') ||
    direccion.value !== (initial.value.direccion || '') ||
    region.value !== (initial.value.region || '') ||
    comuna.value !== (initial.value.comuna || '') ||
    String(capacidad.value) !== String(initial.value.capacidad || '') ||
    email.value !== (initial.value.email || '') ||
    numeroContacto.value !== (initial.value.phone || '') ||
    !!fotoFile.value ||
    (manualCoords.value && (latitud.value !== (initial.value.latitud ?? null) || longitud.value !== (initial.value.longitud ?? null)))
})

const previewLat = computed(() => manualCoords.value ? latitud.value : (initial.value.latitud ?? null))
const previewLng = computed(() => manualCoords.value ? longitud.value : (initial.value.longitud ?? null))

function toggleManualCoords() {
  if (!manualCoords.value) {
    latitud.value = initial.value.latitud ?? null
    longitud.value = initial.value.longitud ?? null
  }
  manualCoords.value = !manualCoords.value
}
const hasSaved = ref(false)

const isValid = computed(() => {
  return nombre.value.trim().length >= 3 &&
    direccion.value.trim() &&
    region.value &&
    comuna.value &&
    Number(capacidad.value) >= 1 &&
    EMAIL_RE.test(email.value) &&
    numeroContacto.value.trim() &&
    !fotoError.value
})

onMounted(async () => {
  try {
    const refugio = await repo.getByIdForOwner(shelterId.value)
    if (!refugio) {
      error.value = 'No se pudo cargar la información del refugio.'
      return
    }
    initial.value = refugio
    nombre.value = refugio.name || ''
    descripcion.value = refugio.description || ''
    direccion.value = refugio.address || ''
    region.value = refugio.region || ''
    comuna.value = refugio.comuna || ''
    capacidad.value = refugio.capacity || ''
    email.value = refugio.email || ''
    numeroContacto.value = refugio.phone || ''
    latitud.value = refugio.latitud ?? null
    longitud.value = refugio.longitud ?? null
    fotoPreview.value = refugio.photo || null
    currentFotoUrl.value = refugio.photo || null
  } catch (e) {
    error.value = e.message || 'Error al cargar el refugio.'
  } finally {
    loading.value = false
  }
})

function markTouched(field) {
  touched.value[field] = true
}

function onFotoSelected(e) {
  fotoError.value = ''
  const file = e.target.files?.[0]
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    fotoError.value = 'Formato no permitido. Usa JPG, PNG o WebP.'
    e.target.value = ''
    return
  }
  if (file.size > MAX_FOTO_MB * 1024 * 1024) {
    fotoError.value = `La imagen supera el máximo de ${MAX_FOTO_MB} MB.`
    e.target.value = ''
    return
  }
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
  fotoError.value = ''
}

async function handleSubmit() {
  error.value = ''
  success.value = false
  touched.value = { nombre: true, direccion: true, region: true, comuna: true, capacidad: true, email: true, numeroContacto: true }
  if (!isValid.value) return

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
      latitud: manualCoords.value ? latitud.value : null,
      longitud: manualCoords.value ? longitud.value : null,
      archivo: fotoFile.value,
    })
    isDirty.value = false
    hasSaved.value = true
    success.value = true
    router.push(`/panel-refugio/${shelterId.value}`)
  } catch (e) {
    error.value = e.message || 'Error al actualizar el refugio.'
  } finally {
    saving.value = false
  }
}

function handleCancel() {
  router.push(`/panel-refugio/${shelterId.value}`)
}

onBeforeRouteLeave((to, from, next) => {
  if (isDirty.value && !saving.value && !hasSaved.value) {
    const ok = window.confirm('Tienes cambios sin guardar. ¿Salir de todos modos?')
    if (!ok) return next(false)
  }
  next()
})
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
                <p class="text-xs text-dark/40">JPG, PNG o WebP · Máx 5 MB</p>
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
              :class="['mt-1.5 w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow', errors.nombre ? 'border-red-400' : 'border-muted']"
              @blur="markTouched('nombre')"
            />
            <p v-if="errors.nombre" class="text-xs text-red-600 mt-1">{{ errors.nombre }}</p>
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
              :class="['mt-1.5 w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow', errors.direccion ? 'border-red-400' : 'border-muted']"
              @blur="markTouched('direccion')"
            />
            <p v-if="errors.direccion" class="text-xs text-red-600 mt-1">{{ errors.direccion }}</p>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="text-xs font-semibold text-dark">Región <span class="text-red-500">*</span></label>
              <select
                v-model="region"
                :class="['mt-1.5 w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none', errors.region ? 'border-red-400' : 'border-muted']"
                @change="comuna = ''; markTouched('region'); markTouched('comuna')"
                @blur="markTouched('region')"
              >
                <option value="" disabled>Selecciona una región</option>
                <option v-for="r in regiones" :key="r" :value="r">{{ r }}</option>
              </select>
              <p v-if="errors.region" class="text-xs text-red-600 mt-1">{{ errors.region }}</p>
            </div>
            <div>
              <label class="text-xs font-semibold text-dark">Comuna <span class="text-red-500">*</span></label>
              <select
                v-model="comuna"
                :disabled="!region"
                :class="['mt-1.5 w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none disabled:opacity-50', errors.comuna ? 'border-red-400' : 'border-muted']"
                @blur="markTouched('comuna')"
              >
                <option value="" disabled>Selecciona una comuna</option>
                <option v-for="c in comunas" :key="c" :value="c">{{ c }}</option>
              </select>
              <p v-if="errors.comuna" class="text-xs text-red-600 mt-1">{{ errors.comuna }}</p>
            </div>
          </div>

          <div>
            <label class="text-xs font-semibold text-dark">Capacidad de animales <span class="text-red-500">*</span></label>
            <input
              v-model="capacidad"
              type="number"
              min="1"
              placeholder="Ej: 50"
              :class="['mt-1.5 w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow', errors.capacidad ? 'border-red-400' : 'border-muted']"
              @blur="markTouched('capacidad')"
            />
            <p v-if="errors.capacidad" class="text-xs text-red-600 mt-1">{{ errors.capacidad }}</p>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="text-xs font-semibold text-dark">Correo electrónico <span class="text-red-500">*</span></label>
              <input
                v-model="email"
                type="email"
                placeholder="Ej: refugio@correo.cl"
                :class="['mt-1.5 w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow', errors.email ? 'border-red-400' : 'border-muted']"
                @blur="markTouched('email')"
              />
              <p v-if="errors.email" class="text-xs text-red-600 mt-1">{{ errors.email }}</p>
            </div>
            <div>
              <label class="text-xs font-semibold text-dark">Número de contacto <span class="text-red-500">*</span></label>
              <input
                v-model="numeroContacto"
                type="tel"
                placeholder="Ej: +56 9 1234 5678"
                :class="['mt-1.5 w-full rounded-md border bg-white px-4 py-2.5 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow', errors.numeroContacto ? 'border-red-400' : 'border-muted']"
                @blur="markTouched('numeroContacto')"
              />
              <p v-if="errors.numeroContacto" class="text-xs text-red-600 mt-1">{{ errors.numeroContacto }}</p>
            </div>
          </div>

          <div>
            <label class="text-xs font-semibold text-dark">Ubicación en el mapa</label>
            <p class="text-xs text-dark/50 mt-1 mb-2">
              Si cambias la dirección, región o comuna, la ubicación se recalcula automáticamente al guardar.
            </p>
            <ShelterMapMini
              :lat="previewLat"
              :lng="previewLng"
              label="Mi refugio"
            />
            <button
              type="button"
              class="text-xs text-olive font-medium hover:underline mt-2"
              @click="toggleManualCoords"
            >
              {{ manualCoords ? 'Usar ubicación automática por comuna' : 'Ajustar coordenadas manualmente (avanzado)' }}
            </button>
            <div v-if="manualCoords" class="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label class="text-xs font-medium text-dark">Latitud</label>
                <input
                  v-model.number="latitud"
                  type="number"
                  step="0.000001"
                  min="-90"
                  max="90"
                  placeholder="-90 a 90"
                  class="mt-1 w-full rounded-md border border-muted bg-white px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive"
                />
              </div>
              <div>
                <label class="text-xs font-medium text-dark">Longitud</label>
                <input
                  v-model.number="longitud"
                  type="number"
                  step="0.000001"
                  min="-180"
                  max="180"
                  placeholder="-180 a 180"
                  class="mt-1 w-full rounded-md border border-muted bg-white px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive"
                />
              </div>
            </div>
          </div>

          <p v-if="errors.foto" class="text-xs text-red-600">{{ errors.foto }}</p>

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
              :disabled="saving || !isValid"
              class="px-6 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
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
