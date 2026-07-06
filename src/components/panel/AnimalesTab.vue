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
    <div v-if="error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ error }}
    </div>

    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-heading">Animales ({{ animals.length }})</h2>
      <button
        class="bg-olive text-white text-sm font-medium px-4 py-2 rounded-md hover:opacity-90 transition-opacity flex items-center gap-1.5"
        @click="openCreate"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Agregar animal
      </button>
    </div>

    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por nombre…"
          class="w-full rounded-md border border-muted bg-white pl-9 pr-4 py-2 text-sm text-heading placeholder:text-dark/30 focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow"
          @input="resetPage"
        />
      </div>
      <select
        v-model="filterSpecies"
        class="rounded-md border border-muted bg-white px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none"
        @change="resetPage"
      >
        <option value="">Todas las especies</option>
        <option value="Perro">Perros</option>
        <option value="Gato">Gatos</option>
        <option value="Otro">Otros</option>
      </select>
      <select
        v-model="filterStatus"
        class="rounded-md border border-muted bg-white px-3 py-2 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none"
        @change="resetPage"
      >
        <option value="">Todos los estados</option>
        <option value="disponible">Disponibles</option>
        <option value="en proceso">En proceso</option>
        <option value="adoptado">Adoptados</option>
      </select>
    </div>

    <div v-if="filteredAnimals.length === 0" class="bg-white rounded-xl border border-muted p-8 text-center">
      <p class="text-dark/60">No se encontraron animales con los filtros actuales.</p>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <div
        v-for="animal in paginatedAnimals"
        :key="animal.id"
        class="relative group"
      >
        <AnimalCard :animal="animal" :hide-location="true" />
        <div class="absolute top-2 left-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            class="bg-white rounded-full p-1.5 shadow-md hover:bg-olive hover:text-white transition-colors text-dark"
            title="Editar"
            aria-label="Editar animal"
            @click.prevent="openEdit(animal)"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            class="bg-white rounded-full p-1.5 shadow-md hover:bg-red-500 hover:text-white transition-colors text-dark"
            title="Eliminar"
            aria-label="Eliminar animal"
            @click.prevent="confirmDelete(animal)"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div v-if="totalPages > 1" class="flex items-center justify-between pt-2 border-t border-muted/40">
      <p class="text-xs text-dark/50">
        Mostrando {{ (currentPage - 1) * ITEMS_PER_PAGE + 1 }}–{{ Math.min(currentPage * ITEMS_PER_PAGE, filteredAnimals.length) }} de {{ filteredAnimals.length }}
      </p>
      <div class="flex items-center gap-1">
        <button
          class="px-2.5 py-1 rounded text-xs font-semibold border border-muted bg-white text-dark/70 hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          ‹ Anterior
        </button>
        <span class="text-xs text-dark/60 px-2">Página {{ currentPage }} / {{ totalPages }}</span>
        <button
          class="px-2.5 py-1 rounded text-xs font-semibold border border-muted bg-white text-dark/70 hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          Siguiente ›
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
