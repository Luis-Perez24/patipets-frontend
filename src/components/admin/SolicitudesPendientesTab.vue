<script setup>
import { ref, onMounted, computed } from 'vue'
import { GetPendingShelterRequestsUseCase } from '@/application/use-cases/admin/GetPendingShelterRequestsUseCase'
import { useRepositories } from '@/composables/useRepositories'
import ShelterRequestDetailModal from '@/components/admin/ShelterRequestDetailModal.vue'

const { admin: adminRepo } = useRepositories()
const getShelterUseCase = new GetPendingShelterRequestsUseCase(adminRepo)

const shelterRequests = ref([])
const loading = ref(true)
const error = ref('')

const selectedRequest = ref(null)
const showDetailModal = ref(false)
const searchQuery = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    shelterRequests.value = await getShelterUseCase.execute()
  } catch (e) {
    error.value = e.message || 'Error al cargar solicitudes.'
    shelterRequests.value = []
  } finally {
    loading.value = false
  }
}

function openDetail(req) {
  selectedRequest.value = req
  showDetailModal.value = true
}

function handleModalClose() {
  showDetailModal.value = false
  selectedRequest.value = null
}

async function handleUpdated() {
  await load()
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('es-CL', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

const filteredRequests = computed(() => {
  if (!searchQuery.value) return shelterRequests.value
  const lowerQ = searchQuery.value.toLowerCase()
  return shelterRequests.value.filter(req => 
    (req.nombre && req.nombre.toLowerCase().includes(lowerQ)) ||
    (req.userName && req.userName.toLowerCase().includes(lowerQ)) ||
    (req.region && req.region.toLowerCase().includes(lowerQ))
  )
})

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Header & Toolbar -->
    <div class="bg-white rounded-2xl border border-black/5 shadow-sm p-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl font-bold text-heading">Solicitudes de refugio</h2>
          <p class="text-sm text-dark/50 mt-0.5">Revisa y gestiona las solicitudes de nuevos refugios</p>
        </div>
        
        <div class="flex items-center gap-3">
          <!-- Search input -->
          <div class="relative w-full sm:w-64">
            <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Buscar por nombre o región..."
              class="w-full pl-9 pr-4 py-2 bg-cream/30 border border-black/5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive/30 transition-all placeholder:text-dark/30"
            />
          </div>
          
          <!-- Refresh Button -->
          <button
            class="w-10 h-10 rounded-xl bg-cream/30 border border-black/5 flex items-center justify-center text-dark/50 hover:bg-olive/10 hover:text-olive hover:border-olive/20 transition-all shrink-0"
            @click="load"
            title="Actualizar lista"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="flex flex-col gap-3">
      <div v-for="n in 4" :key="n" class="bg-white rounded-2xl border border-black/5 p-5 flex items-center gap-4 animate-pulse">
        <div class="w-10 h-10 rounded-full bg-muted/30 shrink-0" />
        <div class="flex-1 space-y-2">
          <div class="h-4 bg-muted/30 rounded w-1/4" />
          <div class="h-3 bg-muted/30 rounded w-1/3" />
        </div>
        <div class="h-8 w-24 bg-muted/30 rounded-lg shrink-0" />
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-50 text-red-700 rounded-2xl p-4 text-sm flex items-center justify-between border border-red-100">
      <div class="flex items-center gap-3">
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        <span>{{ error }}</span>
      </div>
      <button class="text-sm font-bold underline hover:no-underline px-3 py-1 bg-red-100 rounded-lg" @click="load">Reintentar</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="shelterRequests.length === 0" class="bg-white rounded-2xl border border-black/5 p-12 text-center shadow-sm">
      <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      </div>
      <h3 class="text-lg font-bold text-heading mb-1">Todo al día</h3>
      <p class="text-dark/50 text-sm">No hay solicitudes de refugios pendientes por revisar en este momento.</p>
    </div>
    
    <!-- No Results (Search) -->
    <div v-else-if="filteredRequests.length === 0" class="bg-white rounded-2xl border border-black/5 p-12 text-center shadow-sm">
      <p class="text-dark/50 font-medium">No se encontraron resultados para "{{ searchQuery }}"</p>
    </div>

    <!-- Table -->
    <template v-else>
      <div class="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-cream/40 text-left text-[11px] font-extrabold text-dark/40 uppercase tracking-widest border-b border-black/5">
              <th scope="col" class="px-5 py-4">Refugio</th>
              <th scope="col" class="px-5 py-4">Ubicación</th>
              <th scope="col" class="px-5 py-4">Encargado</th>
              <th scope="col" class="px-5 py-4">Capacidad</th>
              <th scope="col" class="px-5 py-4">Estado</th>
              <th scope="col" class="px-5 py-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-black/5">
            <tr v-for="req in filteredRequests" :key="'s-' + req.id" class="hover:bg-cream/20 transition-colors group">
              <td class="px-5 py-4 font-medium text-heading">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-olive/10 to-olive/20 flex items-center justify-center shrink-0 border border-olive/20 group-hover:scale-105 transition-transform">
                    <span class="text-olive font-extrabold text-sm">{{ req.nombre?.[0]?.toUpperCase() || '?' }}</span>
                  </div>
                  <div>
                    <p class="font-bold text-heading max-w-[160px] truncate" :title="req.nombre">{{ req.nombre }}</p>
                    <p class="text-xs font-semibold text-dark/40">{{ formatDate(req.requestDate) }}</p>
                  </div>
                </div>
              </td>
              
              <td class="px-5 py-4">
                <div class="flex items-center gap-1.5 text-dark/70">
                  <svg class="w-3.5 h-3.5 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
                  <span class="max-w-[120px] truncate font-medium">{{ req.region }}</span>
                </div>
              </td>
              
              <td class="px-5 py-4 text-dark/70 font-medium">
                <div class="flex items-center gap-2">
                  <div class="w-6 h-6 rounded-full bg-dark/5 flex items-center justify-center shrink-0">
                    <svg class="w-3 h-3 text-dark/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                  </div>
                  <span class="max-w-[120px] truncate" :title="req.userName">{{ req.userName }}</span>
                </div>
              </td>
              
              <td class="px-5 py-4">
                <span class="inline-flex items-center gap-1 text-dark/70 font-medium">
                  {{ req.capacidad ? req.capacidad : '—' }} 
                  <span v-if="req.capacidad" class="text-xs text-dark/40">masc.</span>
                </span>
              </td>
              
              <td class="px-5 py-4">
                <span class="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full border border-amber-200/50">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                  Pendiente
                </span>
              </td>
              
              <td class="px-5 py-4 text-right">
                <button
                  class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-dark/40 hover:bg-olive/10 hover:text-olive transition-colors"
                  @click="openDetail(req)"
                  title="Ver detalles"
                >
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <ShelterRequestDetailModal
      :show="showDetailModal"
      :request="selectedRequest"
      @close="handleModalClose"
      @updated="handleUpdated"
    />
  </div>
</template>
