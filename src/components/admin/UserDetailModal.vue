<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { GetUserUseCase } from '@/application/use-cases/admin/GetUserUseCase'
import { UpdateUserUseCase } from '@/application/use-cases/admin/UpdateUserUseCase'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import AppAvatar from '@/components/ui/AppAvatar.vue'
import { useRepositories } from '@/composables/useRepositories'

const props = defineProps({
  userId: { type: String, default: null },
  show: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'updated'])

const { admin: repo } = useRepositories()
const getUserUseCase = new GetUserUseCase(repo)
const updateUserUseCase = new UpdateUserUseCase(repo)

const user = ref(null)
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const editName = ref('')
const editRole = ref('')
const editPhone = ref('')
const editLocation = ref('')
const editBio = ref('')

let cancelled = false

const ROLE_OPTIONS = [
  { value: 'CIUDADANO', label: 'Ciudadano' },
  { value: 'VOLUNTARIO', label: 'Voluntario' },
  { value: 'PADRINO', label: 'Padrino' },
  { value: 'REFUGIO', label: 'Refugio' },
  { value: 'ADMIN', label: 'Admin' },
]

watch(() => props.show, async (v) => {
  if (v && props.userId) {
    cancelled = false
    error.value = ''
    loading.value = true
    try {
      user.value = await getUserUseCase.execute(props.userId)
      if (cancelled) return
      editName.value = user.value.name
      editRole.value = user.value.roles?.[0]?.toUpperCase() || ''
      editPhone.value = user.value.phone || ''
      editLocation.value = user.value.location || ''
      editBio.value = user.value.bio || ''
    } catch (e) {
      if (cancelled) return
      error.value = e.message || 'Error al cargar usuario.'
    } finally {
      if (!cancelled) loading.value = false
    }
  } else {
    cancelled = true
  }
})

onUnmounted(() => { cancelled = true })

async function handleSave() {
  if (!editName.value.trim()) {
    error.value = 'El nombre es obligatorio.'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const data = { name: editName.value.trim() }
    if (editRole.value) data.roles = [editRole.value]
    data.phone = editPhone.value.trim()
    data.location = editLocation.value.trim()
    data.bio = editBio.value.trim()
    await updateUserUseCase.execute(props.userId, data)
    emit('updated')
    emit('close')
  } catch (e) {
    error.value = e.message || 'Error al actualizar usuario.'
  } finally {
    saving.value = false
  }
}

function handleClose() {
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-modal-title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="handleClose"
    >
      <div class="bg-white rounded-xl w-full max-w-2xl shadow-xl max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between px-6 pt-6 pb-4">
          <h3 id="user-modal-title" class="text-lg font-bold text-heading">Detalle del usuario</h3>
          <button aria-label="Cerrar" @click="handleClose" class="text-dark/50 hover:text-dark p-1 rounded-lg hover:bg-muted transition-colors">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div v-if="loading" class="flex items-center justify-center py-20">
          <AppSpinner size="lg" />
        </div>

        <div v-else-if="error && !user" class="p-6">
          <div class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">{{ error }}</div>
        </div>

        <form v-else-if="user" class="flex-1 overflow-y-auto px-6 pb-6" @submit.prevent="handleSave">
          <div class="flex items-center gap-4 pb-5 mb-5 border-b border-muted">
            <AppAvatar
              :src="user.avatar"
              :initials="user.name?.[0]"
              :alt="user.name"
              size="md"
              class="bg-olive/15 text-olive"
            />
            <div class="min-w-0">
              <p class="font-semibold text-heading">{{ user.name }}</p>
              <p class="text-sm text-dark/60 truncate">{{ user.email }}</p>
            </div>
            <span
              :class="user.blocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'"
              class="text-xs font-semibold px-2.5 py-1 rounded-full ml-auto shrink-0"
            >
              {{ user.blocked ? 'Bloqueado' : 'Activo' }}
            </span>
          </div>

          <div class="mb-5">
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Información general</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-semibold text-dark">Nombre</label>
                <input
                  v-model="editName"
                  class="w-full rounded-lg border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive transition-shadow"
                />
              </div>
              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-semibold text-dark">Rol</label>
                <select
                  v-model="editRole"
                  class="w-full rounded-lg border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive transition-shadow"
                >
                  <option value="">Seleccionar rol</option>
                  <option
                    v-for="opt in ROLE_OPTIONS"
                    :key="opt.value"
                    :value="opt.value"
                  >
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>
            <div class="flex flex-col gap-1.5 mt-4">
              <label class="text-xs font-semibold text-dark">Email</label>
              <input
                :value="user.email"
                disabled
                class="w-full rounded-lg border border-muted bg-muted/30 px-4 py-2.5 text-sm text-dark/50 cursor-not-allowed"
              />
            </div>
          </div>

          <div class="mb-5">
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Contacto</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-semibold text-dark">Teléfono</label>
                <input
                  v-model="editPhone"
                  class="w-full rounded-lg border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive transition-shadow"
                />
              </div>
              <div class="flex flex-col gap-1.5">
                <label class="text-xs font-semibold text-dark">Ubicación</label>
                <input
                  v-model="editLocation"
                  class="w-full rounded-lg border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive transition-shadow"
                />
              </div>
            </div>
          </div>

          <div class="mb-5">
            <h4 class="text-xs font-bold text-dark/50 uppercase tracking-wider mb-3">Otros</h4>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-semibold text-dark">Biografía</label>
              <textarea
                v-model="editBio"
                rows="2"
                class="w-full rounded-lg border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive transition-shadow resize-none"
              />
            </div>
            <div class="flex flex-col gap-1.5 mt-4">
              <label class="text-xs font-semibold text-dark">Fecha de registro</label>
              <input
                :value="new Date(user.createdAt).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })"
                disabled
                class="w-full rounded-lg border border-muted bg-muted/30 px-4 py-2.5 text-sm text-dark/50 cursor-not-allowed"
              />
            </div>
          </div>

          <p v-if="error && user" class="text-red-600 text-sm mb-3">{{ error }}</p>

          <div class="flex gap-3 justify-end pt-4 border-t border-muted">
            <button
              type="button"
              class="px-4 py-2 rounded-lg text-sm font-medium text-dark bg-muted hover:bg-muted-hover transition-colors"
              @click="handleClose"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="px-4 py-2 rounded-lg text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60 flex items-center gap-2 transition-all"
            >
              <AppSpinner v-if="saving" size="sm" />
              Guardar cambios
            </button>
          </div>
        </form>
        <div v-else class="p-10 text-center text-dark/60">
          No se pudo cargar el usuario.
        </div>
      </div>
    </div>
  </Teleport>
</template>
