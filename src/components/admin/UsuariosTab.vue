<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { GetUsersPageUseCase } from '@/application/use-cases/admin/GetUsersPageUseCase'
import { ToggleUserBlockUseCase } from '@/application/use-cases/admin/ToggleUserBlockUseCase'
import UserDetailModal from '@/components/admin/UserDetailModal.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import { useRepositories } from '@/composables/useRepositories'

const { admin: repo } = useRepositories()
const getPageUseCase = new GetUsersPageUseCase(repo)
const blockUseCase = new ToggleUserBlockUseCase(repo)

const users = ref([])
const loading = ref(true)
const processing = ref(null)
const error = ref('')
const search = ref('')
const roleFilter = ref('')
const selectedUserId = ref(null)
const showDetailModal = ref(false)

const page = ref(0)
const totalPages = ref(0)
const totalElements = ref(0)
const size = 10

const filteredUsers = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return users.value
  return users.value.filter(u =>
    (u.name && u.name.toLowerCase().includes(q)) ||
    (u.email && u.email.toLowerCase().includes(q))
  )
})

const confirmAction = ref(null)
const showConfirm = ref(false)

let searchTimer = null

onUnmounted(() => clearTimeout(searchTimer))

function openDetail(userId) {
  selectedUserId.value = userId
  showDetailModal.value = true
}

async function loadUsers() {
  loading.value = true
  error.value = ''
  try {
    const filters = { page: page.value, size }
    if (search.value.trim()) {
      filters.size = 1000
      filters.page = 0
    }
    if (roleFilter.value) filters.rol = roleFilter.value
    const result = await getPageUseCase.execute(filters)
    users.value = result.items
    totalPages.value = result.totalPages
    totalElements.value = result.totalElements
    page.value = result.page
  } catch (e) {
    error.value = e.message || 'Error al cargar usuarios.'
  } finally {
    loading.value = false
  }
}

function onSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 0
    loadUsers()
  }, 300)
}

function onFilterChange() {
  page.value = 0
  loadUsers()
}

function prevPage() {
  clearTimeout(searchTimer)
  if (page.value > 0) {
    page.value--
    loadUsers()
  }
}

function nextPage() {
  clearTimeout(searchTimer)
  if (page.value < totalPages.value - 1) {
    page.value++
    loadUsers()
  }
}

function confirmToggleBlock(user) {
  confirmAction.value = user
  showConfirm.value = true
}

async function handleConfirmBlock() {
  if (!confirmAction.value) return
  const user = confirmAction.value
  processing.value = user.id
  error.value = ''
  try {
    await blockUseCase.execute(user.id, !user.blocked)
    showConfirm.value = false
    confirmAction.value = null
    await loadUsers()
  } catch (e) {
    error.value = e.message || 'Error al cambiar estado del usuario.'
  } finally {
    processing.value = null
  }
}

function handleCancelBlock() {
  showConfirm.value = false
  confirmAction.value = null
}

const ROLE_OPTIONS = [
  { value: '', label: 'Todos los roles' },
  { value: 'CIUDADANO', label: 'Ciudadano' },
  { value: 'VOLUNTARIO', label: 'Voluntario' },
  { value: 'PADRINO', label: 'Padrino' },
  { value: 'REFUGIO', label: 'Refugio' },
  { value: 'ADMIN', label: 'Admin' },
]

onMounted(loadUsers)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-heading">Usuarios</h2>
        <p class="text-sm text-dark/50 mt-0.5">
          {{ search.trim() ? filteredUsers.length : totalElements }} usuarios{{ search.trim() ? ' encontrados' : ' registrados' }}
        </p>
      </div>
      <button
        class="text-sm text-olive font-medium hover:underline"
        @click="loadUsers"
      >
        Actualizar
      </button>
    </div>

    <div class="flex gap-3 flex-wrap">
      <div class="relative flex-1 min-w-[200px]">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          v-model="search"
          class="w-full rounded-lg border border-muted pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive transition-shadow"
          placeholder="Buscar por nombre o email..."
          aria-label="Buscar usuarios por nombre o email"
          @input="onSearchInput"
        />
      </div>
      <select
        v-model="roleFilter"
        class="rounded-lg border border-muted px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive"
        @change="onFilterChange"
      >
        <option
          v-for="opt in ROLE_OPTIONS"
          :key="opt.value"
          :value="opt.value"
        >
          {{ opt.label }}
        </option>
      </select>
    </div>

    <div v-if="loading" class="flex flex-col gap-2">
      <div v-for="n in 5" :key="n" class="bg-white rounded-xl border border-muted p-4 flex items-center gap-4 animate-pulse">
        <div class="w-10 h-10 rounded-full bg-muted shrink-0" />
        <div class="flex-1 space-y-2">
          <div class="h-4 bg-muted rounded w-1/3" />
          <div class="h-3 bg-muted rounded w-1/2" />
        </div>
        <div class="h-8 w-20 bg-muted rounded-md" />
      </div>
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm flex items-center justify-between">
      <span>{{ error }}</span>
      <button class="text-sm font-semibold underline hover:no-underline" @click="loadUsers">Reintentar</button>
    </div>

    <div v-else-if="filteredUsers.length === 0" class="bg-white rounded-xl border border-muted p-10 text-center">
      <svg class="w-12 h-12 mx-auto text-dark/20 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
      </svg>
      <p class="text-dark/60 font-medium">No se encontraron usuarios</p>
      <p class="text-dark/40 text-sm">Intenta ajustar los filtros de búsqueda</p>
    </div>

    <div v-else class="bg-white rounded-xl border border-muted overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-muted/30">
          <tr>
            <th scope="col" class="text-left px-4 py-3 font-semibold text-heading">Nombre</th>
            <th scope="col" class="text-left px-4 py-3 font-semibold text-heading">Email</th>
            <th scope="col" class="text-left px-4 py-3 font-semibold text-heading">Roles</th>
            <th scope="col" class="text-left px-4 py-3 font-semibold text-heading">Estado</th>
            <th scope="col" class="text-right px-4 py-3 font-semibold text-heading">Acción</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-muted">
          <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-cream/40 transition-colors cursor-pointer" @click="openDetail(user.id)">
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
                @click.stop="confirmToggleBlock(user)"
              >
                {{ user.blocked ? 'Desbloquear' : 'Bloquear' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="!search.trim()" class="flex items-center justify-between px-4 py-3 border-t border-muted bg-muted/20">
        <p class="text-xs text-dark/50">
          Página {{ page + 1 }} de {{ totalPages }}
        </p>
        <div class="flex gap-2">
          <button
            :disabled="page <= 0"
            class="px-3 py-1.5 text-xs font-medium rounded-md border border-muted bg-white text-dark/70 hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            @click="prevPage"
          >
            Anterior
          </button>
          <button
            :disabled="page >= totalPages - 1"
            class="px-3 py-1.5 text-xs font-medium rounded-md border border-muted bg-white text-dark/70 hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            @click="nextPage"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>

    <UserDetailModal
      :show="showDetailModal"
      :user-id="selectedUserId"
      @close="showDetailModal = false"
      @updated="loadUsers"
    />

    <ConfirmModal
      :show="showConfirm"
      :title="confirmAction?.blocked ? 'Desbloquear usuario' : 'Bloquear usuario'"
      :message="confirmAction?.blocked
        ? `¿Estás seguro de desbloquear a ${confirmAction?.name}?`
        : `¿Estás seguro de bloquear a ${confirmAction?.name}?`"
      :confirm-text="confirmAction?.blocked ? 'Desbloquear' : 'Bloquear'"
      :danger="!confirmAction?.blocked"
      :loading="processing !== null"
      @confirm="handleConfirmBlock"
      @cancel="handleCancelBlock"
    />
  </div>
</template>
