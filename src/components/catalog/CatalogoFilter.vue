<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  filters: {
    type: Object,
    default: () => ({
      species: '',
      location: '',
      size: [],
      ageGroup: '',
    }),
  },
})
const emit = defineEmits(['apply', 'clear'])

const local = ref({ ...props.filters })

watch(() => props.filters, (v) => {
  local.value = { ...v }
}, { deep: true })

function clearAll() {
  local.value = { species: '', location: '', size: [], ageGroup: '', shelterName: '' }
  emit('clear')
}

function apply() {
  emit('apply', { ...local.value })
}

function toggleSize(val) {
  const arr = [...local.value.size]
  const idx = arr.indexOf(val)
  if (idx >= 0) arr.splice(idx, 1)
  else arr.push(val)
  local.value.size = arr
}
</script>

<template>
  <aside class="w-full lg:w-80 shrink-0">
    <div class="bg-white/70 backdrop-blur-md rounded-2xl border border-white/50 shadow-sm p-6 flex flex-col gap-6">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-heading">Filtros</h2>
        <button @click="clearAll" class="text-sm font-medium text-olive hover:underline">Limpiar</button>
      </div>

      <!-- Especies -->
      <div>
        <p class="text-xs font-semibold text-heading tracking-wide mb-3">ESPECIES</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="sp in ['Perro', 'Gato', 'Otro']"
            :key="sp"
            @click="local.species = local.species === sp ? '' : sp"
            :class="[
              'px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm active:scale-95',
              local.species === sp
                ? 'bg-olive text-white shadow-md'
                : 'bg-white border border-black/5 text-dark hover:border-olive/30',
            ]"
          >
            {{ sp }}
          </button>
        </div>
      </div>

      <!-- Región -->
      <div>
        <p class="text-xs font-semibold text-heading tracking-wide mb-3">REGIÓN</p>
        <div class="relative">
          <select
            v-model="local.location"
            class="w-full rounded-md border border-muted bg-white px-4 py-2.5 text-sm text-heading focus:outline-none focus:ring-2 focus:ring-olive/40 focus:border-olive transition-shadow appearance-none cursor-pointer"
          >
            <option value="">Todas las regiones</option>
            <option value="Araucanía">Araucanía</option>
            <option value="Metropolitana">Metropolitana</option>
            <option value="Los Ríos">Los Ríos</option>
          </select>
          <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      <!-- Tamaño -->
      <div>
        <p class="text-xs font-semibold text-heading tracking-wide mb-3">TAMAÑO</p>
        <div class="grid grid-cols-2 gap-x-4 gap-y-3">
          <label v-for="opt in [
            { val: 'Pequeño', label: 'Pequeño (0-10kg)' },
            { val: 'Mediano', label: 'Mediano (11-25kg)' },
            { val: 'Grande', label: 'Grande (26+kg)' },
          ]" :key="opt.val" class="flex items-center gap-3 cursor-pointer">
            <div
              @click="toggleSize(opt.val)"
              role="checkbox"
              :aria-checked="local.size.includes(opt.val)"
              :tabindex="0"
              @keydown.enter.prevent="toggleSize(opt.val)"
              @keydown.space.prevent="toggleSize(opt.val)"
              :class="[
                'w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors',
                local.size.includes(opt.val)
                  ? 'bg-olive border-olive'
                  : 'bg-muted border-transparent',
              ]"
            >
              <svg v-if="local.size.includes(opt.val)" class="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span class="text-sm text-dark">{{ opt.label }}</span>
          </label>
        </div>
      </div>

      <!-- Edad -->
      <div>
        <p class="text-xs font-semibold text-heading tracking-wide mb-3">EDAD</p>
        <div class="flex flex-col gap-3">
          <label v-for="opt in [
            { val: 'cachorro', label: 'Cachorro' },
            { val: 'adulto', label: 'Adulto' },
            { val: 'senior', label: 'Senior' },
          ]" :key="opt.val" class="flex items-center gap-3 cursor-pointer">
            <div
              @click="local.ageGroup = local.ageGroup === opt.val ? '' : opt.val"
              :class="[
                'w-4 h-4 rounded-full shrink-0 flex items-center justify-center transition-colors',
                local.ageGroup === opt.val
                  ? 'bg-olive border-olive'
                  : 'bg-muted border-transparent',
              ]"
            >
              <div v-if="local.ageGroup === opt.val" class="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
            <span class="text-sm text-dark">{{ opt.label }}</span>
          </label>
        </div>
      </div>

      <button
        @click="apply"
        class="w-full bg-olive hover:bg-olive/90 text-white font-semibold py-3 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md active:scale-95 mt-2"
      >
        Aplicar filtros
      </button>
    </div>
  </aside>
</template>
