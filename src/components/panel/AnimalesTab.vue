<script setup>
import { ref, computed } from 'vue'
import { DeleteAnimalUseCase } from '@/application/use-cases/shelter/DeleteAnimalUseCase'
import AnimalCard from '@/components/catalog/AnimalCard.vue'
import FormularioAnimal from '@/components/panel/FormularioAnimal.vue'
import { useRepositories } from '@/composables/useRepositories'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
  animals: { type: Array, required: true },
  shelterName: { type: String, default: '' },
  shelterId: { type: String, default: '' },
  location: { type: String, default: '' },
})
const emit = defineEmits(['refresh'])

const { animal: repo } = useRepositories()
const deleteUseCase = new DeleteAnimalUseCase(repo)

const showForm = ref(false)
const editingAnimal = ref(null)
const error = ref('')
const showDeleteConfirm = ref(false)
const animalToDelete = ref(null)

const searchQuery = ref('')
const filterSpecies = ref('')
const filterStatus = ref('')

const ITEMS_PER_PAGE = 12
const currentPage = ref(1)

const filteredAnimals = computed(() => {
  let list = props.animals
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim()
    list = list.filter(a => a.name?.toLowerCase().includes(q))
  }
  if (filterSpecies.value) {
    list = list.filter(a => a.species === filterSpecies.value)
  }
  if (filterStatus.value) {
    list = list.filter(a => a.status === filterStatus.value)
  }
  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredAnimals.value.length / ITEMS_PER_PAGE)))
const paginatedAnimals = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE
  return filteredAnimals.value.slice(start, start + ITEMS_PER_PAGE)
})

function resetPage() {
  currentPage.value = 1
}

function openCreate() {
  editingAnimal.value = null
  showForm.value = true
}

function openEdit(animal) {
  editingAnimal.value = animal
  showForm.value = true
}

function confirmDelete(animal) {
  animalToDelete.value = animal
  showDeleteConfirm.value = true
}

async function handleDelete() {
  if (!animalToDelete.value) return
  const animal = animalToDelete.value
  showDeleteConfirm.value = false
  animalToDelete.value = null
  try {
    await deleteUseCase.execute(props.shelterId, animal.id)
    error.value = ''
    emit('refresh')
  } catch (e) {
    error.value = e.message || 'Error al eliminar animal.'
  }
}

function handleSaved() {
  showForm.value = false
  editingAnimal.value = null
  emit('refresh')
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div v-if="error" class="bg-red-50 text-red-700 rounded-2xl p-4 text-sm font-medium flex items-center gap-3 border border-red-100 shadow-sm">
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
      {{ error }}
    </div>

    <!-- Header & Toolbar -->
    <div class="bg-white rounded-3xl border border-black/5 shadow-sm p-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 class="text-2xl font-extrabold text-heading">Animales ({{ animals.length }})</h2>
          <p class="text-sm text-dark/50 mt-1 font-medium">Gestiona el catálogo de animales de tu refugio.</p>
        </div>
        
        <button
          class="bg-olive text-white text-sm font-bold px-5 py-3 rounded-xl hover:bg-olive/90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-olive/20 transition-all flex items-center justify-center gap-2"
          @click="openCreate"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Registrar animal
        </button>
      </div>

      <div class="h-px w-full bg-black/5 my-6"></div>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Buscar por nombre…"
            class="w-full rounded-xl border border-black/5 bg-cream/30 pl-10 pr-4 py-2.5 text-sm font-medium text-heading placeholder:text-dark/40 focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all"
            @input="resetPage"
          />
        </div>
        
        <div class="relative min-w-[160px]">
          <select
            v-model="filterSpecies"
            class="w-full rounded-xl border border-black/5 bg-cream/30 px-4 py-2.5 text-sm font-medium text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all appearance-none cursor-pointer"
            @change="resetPage"
          >
            <option value="">Todas las especies</option>
            <option value="Perro">Perros</option>
            <option value="Gato">Gatos</option>
            <option value="Otro">Otros</option>
          </select>
          <svg class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </div>

        <div class="relative min-w-[180px]">
          <select
            v-model="filterStatus"
            class="w-full rounded-xl border border-black/5 bg-cream/30 px-4 py-2.5 text-sm font-medium text-heading focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all appearance-none cursor-pointer"
            @change="resetPage"
          >
            <option value="">Todos los estados</option>
            <option value="disponible">Disponibles</option>
            <option value="en proceso">En proceso</option>
            <option value="adoptado">Adoptados</option>
          </select>
          <svg class="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredAnimals.length === 0" class="bg-white rounded-3xl border border-black/5 p-12 text-center shadow-sm">
      <div class="w-16 h-16 rounded-full bg-olive/5 text-olive flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      </div>
      <h3 class="text-lg font-bold text-heading">Sin resultados</h3>
      <p class="text-dark/50 text-sm mt-1">No se encontraron animales que coincidan con tus filtros.</p>
    </div>

    <!-- Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
      <div
        v-for="animal in paginatedAnimals"
        :key="animal.id"
        class="relative group"
      >
        <AnimalCard :animal="animal" :hide-location="true" />
        
        <!-- Floating Action Menu -->
        <div class="absolute top-4 left-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300 z-10">
          <button
            class="bg-white/95 backdrop-blur-sm rounded-full p-2.5 shadow-lg border border-black/5 hover:bg-olive hover:text-white transition-colors text-dark/70 group/btn"
            title="Editar animal"
            @click.prevent="openEdit(animal)"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </button>
          <button
            class="bg-white/95 backdrop-blur-sm rounded-full p-2.5 shadow-lg border border-black/5 hover:bg-red-500 hover:text-white transition-colors text-dark/70 group/btn"
            title="Eliminar animal"
            @click.prevent="confirmDelete(animal)"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="flex items-center justify-between pt-4">
      <p class="text-sm font-medium text-dark/50">
        Mostrando {{ (currentPage - 1) * ITEMS_PER_PAGE + 1 }}–{{ Math.min(currentPage * ITEMS_PER_PAGE, filteredAnimals.length) }} de {{ filteredAnimals.length }}
      </p>
      <div class="flex items-center gap-2">
        <button
          class="px-4 py-2 rounded-xl text-sm font-bold border border-black/5 bg-white text-dark/70 hover:bg-cream/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          Anterior
        </button>
        <span class="text-sm font-bold text-dark/70 px-2">{{ currentPage }} / {{ totalPages }}</span>
        <button
          class="px-4 py-2 rounded-xl text-sm font-bold border border-black/5 bg-white text-dark/70 hover:bg-cream/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          Siguiente
        </button>
      </div>
    </div>

    <FormularioAnimal
      :show="showForm"
      :animal="editingAnimal"
      :shelter-name="shelterName"
      :shelter-id="shelterId"
      :location="location"
      @close="showForm = false; editingAnimal = null"
      @saved="handleSaved"
    />

    <ConfirmModal
      :show="showDeleteConfirm"
      title="Eliminar animal"
      :message="`¿Eliminar a ${animalToDelete?.name}?`"
      confirm-text="Eliminar"
      :danger="true"
      @confirm="handleDelete"
      @cancel="showDeleteConfirm = false; animalToDelete = null"
    />
  </div>
</template>
