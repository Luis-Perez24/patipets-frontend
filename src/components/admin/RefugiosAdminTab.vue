<script setup>
import { ref, onMounted } from 'vue'
import { GetAllRefugiosUseCase } from '@/application/use-cases/admin/GetAllRefugiosUseCase'
import { useRepositories } from '@/composables/useRepositories'
import DetalleRefugioAdminModal from '@/components/admin/DetalleRefugioAdminModal.vue'

const { admin: adminRepo } = useRepositories()
const getRefugiosUseCase = new GetAllRefugiosUseCase(adminRepo)

const refugios = ref([])
const loading = ref(true)
const error = ref('')

const filters = ref({ estado: '', busqueda: '' })
const page = ref(0)
const totalPages = ref(0)
const totalElements = ref(0)
const pageSize = 20

const selectedRefugio = ref(null)
const showDetailModal = ref(false)

let searchTimer = null

async function load() {
  loading.value = true
  error.value = ''
  const params = { page: page.value, size: pageSize }
  if (filters.value.estado) params.estado = filters.value.estado
  if (filters.value.busqueda) params.busqueda = filters.value.busqueda
  try {
    const result = await getRefugiosUseCase.execute(params)
    refugios.value = result.items
    totalPages.value = result.totalPages
    totalElements.value = result.totalElements
  } catch (e) {
    error.value = e.message || 'Error al cargar refugios.'
    refugios.value = []
  } finally {
    loading.value = false
  }
}

function onSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 0
    load()
  }, 400)
}

function onFilterChange() {
  page.value = 0
  load()
}

function prevPage() {
  if (page.value > 0) {
    page.value--
    load()
  }
}

function nextPage() {
  if (page.value < totalPages.value - 1) {
    page.value++
    load()
  }
}

function openDetail(refugio) {
  selectedRefugio.value = refugio
  showDetailModal.value = true
}

function handleModalClose() {
  showDetailModal.value = false
  selectedRefugio.value = null
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-CL', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

const statusClass = (s) => {
  const st = (s || '').toLowerCase()
  if (st === 'aprobado') return 'bg-green-100 text-green-800'
  if (st === 'rechazado') return 'bg-red-100 text-red-800'
  if (st === 'pendiente') return 'bg-amber-100 text-amber-800'
  return 'bg-gray-100 text-gray-800'
}

const statusLabel = (s) => {
  const st = (s || '').toLowerCase()
  if (st === 'aprobado') return 'Aprobado'
  if (st === 'rechazado') return 'Rechazado'
  if (st === 'pendiente') return 'Pendiente'
  return s || '—'
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div>
      <h2 class="text-xl font-bold text-heading">Gestión de refugios</h2>
      <p class="text-sm text-dark/50 mt-0.5">Listado completo de refugios registrados en la plataforma</p>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <input
        v-model="filters.busqueda"
        type="text"
        placeholder="Buscar por nombre..."
        aria-label="Buscar refugios"
        class="px-3 py-2 rounded-lg border border-muted text-sm bg-white w-64 focus:outline-none focus:ring-2 focus:ring-olive/40"
        @input="onSearchInput"
      />
      <select
        v-model="filters.estado"
        aria-label="Filtrar por estado"
        class="px-3 py-2 rounded-lg border border-muted text-sm bg-white focus:outline-none focus:ring-2 focus:ring-olive/40"
        @change="onFilterChange"
      >
        <option value="">Todos los estados</option>
        <option value="PENDIENTE">Pendiente</option>
        <option value="APROBADO">Aprobado</option>
        <option value="RECHAZADO">Rechazado</option>
      </select>
      <button
        class="text-sm text-olive font-medium hover:underline ml-auto"
        @click="load"
      >
        Actualizar
      </button>
    </div>

    <div v-if="loading" class="flex flex-col gap-2">
      <div v-for="n in 5" :key="n" class="bg-white rounded-xl border border-muted p-4 flex items-center gap-4 animate-pulse">
        <div class="w-10 h-10 rounded-full bg-muted shrink-0" />
        <div class="flex-1 grid grid-cols-5 gap-4">
          <div class="h-4 bg-muted rounded col-span-1" />
          <div class="h-4 bg-muted rounded col-span-1" />
          <div class="h-4 bg-muted rounded col-span-1" />
          <div class="h-4 bg-muted rounded col-span-1" />
          <div class="h-4 bg-muted rounded col-span-1" />
        </div>
        <div class="h-8 w-24 bg-muted rounded-md shrink-0" />
      </div>
    </div>

    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm flex items-center justify-between">
      <span>{{ error }}</span>
      <button class="text-sm font-semibold underline hover:no-underline" @click="load">Reintentar</button>
    </div>

    <div v-else-if="refugios.length === 0" class="bg-white rounded-xl border border-muted p-10 text-center">
      <svg class="w-12 h-12 mx-auto text-dark/20 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      <p class="text-dark/60 font-medium">No se encontraron refugios</p>
      <p class="text-dark/40 text-sm">Prueba con otros filtros</p>
    </div>

    <template v-else>
      <div class="bg-white rounded-xl border border-muted overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-muted/50 text-left text-xs font-bold text-dark/60 uppercase tracking-wider">
              <th scope="col" class="px-4 py-3">Nombre</th>
              <th scope="col" class="px-4 py-3">Región</th>
              <th scope="col" class="px-4 py-3">Estado</th>
              <th scope="col" class="px-4 py-3">Email</th>
              <th scope="col" class="px-4 py-3">Capacidad</th>
              <th scope="col" class="px-4 py-3">Creado por</th>
              <th scope="col" class="px-4 py-3">Registro</th>
              <th scope="col" class="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-muted">
            <tr v-for="ref in refugios" :key="'rf-' + ref.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-4 py-3 font-medium text-heading">{{ ref.name }}</td>
              <td class="px-4 py-3 text-dark/70">{{ ref.region }}</td>
              <td class="px-4 py-3">
                <span :class="statusClass(ref.status)" class="text-xs font-semibold px-2 py-0.5 rounded-full">{{ statusLabel(ref.status) }}</span>
              </td>
              <td class="px-4 py-3 text-dark/70 max-w-[160px] truncate" :title="ref.email">{{ ref.email || '—' }}</td>
              <td class="px-4 py-3 text-dark/70">{{ ref.capacity ? ref.capacity + ' masc.' : '—' }}</td>
              <td class="px-4 py-3 text-dark/70 max-w-[120px] truncate" :title="ref.userName">{{ ref.userName || '—' }}</td>
              <td class="px-4 py-3 text-dark/50 text-xs">{{ formatDate(ref.createdAt) }}</td>
              <td class="px-4 py-3 text-right">
                <button
                  class="text-dark/70 hover:bg-dark/5 hover:text-dark text-xs font-semibold px-3 py-1.5 rounded-md transition-colors border border-transparent hover:border-dark/10"
                  @click="openDetail(ref)"
                >
                  Ver detalle
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="flex items-center justify-between text-sm">
        <p class="text-dark/50">{{ totalElements }} refugios en total</p>
        <div class="flex items-center gap-2">
          <button
            :disabled="page === 0"
            class="px-3 py-1.5 rounded-md border border-muted text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors"
            @click="prevPage"
          >
            Anterior
          </button>
          <span class="text-dark/60">Página {{ page + 1 }} de {{ totalPages }}</span>
          <button
            :disabled="page >= totalPages - 1"
            class="px-3 py-1.5 rounded-md border border-muted text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors"
            @click="nextPage"
          >
            Siguiente
          </button>
        </div>
      </div>
    </template>

    <DetalleRefugioAdminModal
      :show="showDetailModal"
      :refugio="selectedRefugio"
      @close="handleModalClose"
    />
  </div>
</template>
