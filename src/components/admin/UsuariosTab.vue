<script setup>
import { ref, onMounted } from 'vue'
import { ShelterRepository } from '@/infrastructure/repositories/ShelterRepository'
import { GetUsersUseCase } from '@/application/use-cases/admin/GetUsersUseCase'
import { ToggleUserBlockUseCase } from '@/application/use-cases/admin/ToggleUserBlockUseCase'
import UserDetailModal from '@/components/admin/UserDetailModal.vue'

const repo = new ShelterRepository()
const getUseCase = new GetUsersUseCase(repo)
const blockUseCase = new ToggleUserBlockUseCase(repo)

const users = ref([])
const loading = ref(true)
const processing = ref(null)
const error = ref('')
const search = ref('')
const roleFilter = ref('')
const fechaDesde = ref('')
const fechaHasta = ref('')
const selectedUserId = ref(null)
const showDetailModal = ref(false)

function openDetail(userId) {
  selectedUserId.value = userId
  showDetailModal.value = true
}

async function loadUsers() {
  loading.value = true
  error.value = ''
  try {
    const filters = {}
    if (search.value.trim()) filters.search = search.value.trim()
    if (roleFilter.value) filters.rol = roleFilter.value
    if (fechaDesde.value) filters.fecha_desde = fechaDesde.value
    if (fechaHasta.value) filters.fecha_hasta = fechaHasta.value
    users.value = await getUseCase.execute(filters)
  } catch (e) {
    error.value = e.message || 'Error al cargar usuarios.'
  } finally {
    loading.value = false
  }
}

async function handleToggleBlock(user) {
  processing.value = user.id
  error.value = ''
  try {
    await blockUseCase.execute(user.id, !user.blocked)
    await loadUsers()
  } catch (e) {
    error.value = e.message || 'Error al cambiar estado del usuario.'
  } finally {
    processing.value = null
  }
}

const ROLE_OPTIONS = [
  { value: '', label: 'Todos los roles' },
  { value: 'ciudadano', label: 'Ciudadano' },
  { value: 'voluntario', label: 'Voluntario' },
  { value: 'padrino', label: 'Padrino' },
  { value: 'refugio', label: 'Refugio' },
  { value: 'admin', label: 'Admin' },
]

onMounted(loadUsers)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-heading">Usuarios ({{ users.length }})</h2>
      <button
        class="text-sm text-olive font-medium hover:underline"
        @click="loadUsers"
      >
        Actualizar
      </button>
    </div>

    <div class="flex gap-4 flex-wrap">
      <input
        v-model="search"
        class="flex-1 min-w-[200px] rounded-md border border-border-subtle px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30"
        placeholder="Buscar por nombre o email..."
        @input="loadUsers"
      />
      <select
        v-model="roleFilter"
        class="rounded-md border border-border-subtle px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30"
        @change="loadUsers"
      >
        <option
          v-for="opt in ROLE_OPTIONS"
          :key="opt.value"
          :value="opt.value"
        >
          {{ opt.label }}
        </option>
      </select>
      <input
        v-model="fechaDesde"
        type="date"
        class="rounded-md border border-border-subtle px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30"
        title="Fecha desde"
        @change="loadUsers"
      />
      <input
        v-model="fechaHasta"
        type="date"
        class="rounded-md border border-border-subtle px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30"
        title="Fecha hasta"
        @change="loadUsers"
      />
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="w-8 h-8 border-4 border-olive/30 border-t-olive rounded-full animate-spin" />
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ error }}
    </div>

    <div v-else-if="users.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">No se encontraron usuarios.</p>
    </div>

    <div v-else class="bg-white rounded-xl border border-muted overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-muted/50">
          <tr>
            <th class="text-left px-4 py-3 font-semibold text-heading">Nombre</th>
            <th class="text-left px-4 py-3 font-semibold text-heading">Email</th>
            <th class="text-left px-4 py-3 font-semibold text-heading">Roles</th>
            <th class="text-left px-4 py-3 font-semibold text-heading">Estado</th>
            <th class="text-right px-4 py-3 font-semibold text-heading">Acción</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-muted">
          <tr v-for="user in users" :key="user.id" class="hover:bg-cream/50 transition-colors cursor-pointer" @click="openDetail(user.id)">
            <td class="px-4 py-3 font-medium text-heading">{{ user.name }}</td>
            <td class="px-4 py-3 text-dark/70">{{ user.email }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-1 flex-wrap">
                <span
                  v-for="role in user.roles"
                  :key="role"
                  class="bg-olive/10 text-olive text-xs font-medium px-2 py-0.5 rounded-full"
                >
                  {{ role }}
                </span>
              </div>
            </td>
            <td class="px-4 py-3">
              <span
                :class="user.blocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'"
                class="text-xs font-semibold px-2.5 py-1 rounded-full"
              >
                {{ user.blocked ? 'Bloqueado' : 'Activo' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <button
                :disabled="processing === user.id"
                :class="user.blocked ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'"
                class="text-xs font-semibold px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
                @click="handleToggleBlock(user)"
              >
                {{ user.blocked ? 'Desbloquear' : 'Bloquear' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <UserDetailModal
      :show="showDetailModal"
      :user-id="selectedUserId"
      @close="showDetailModal = false"
      @updated="loadUsers"
    />
  </div>
</template>
