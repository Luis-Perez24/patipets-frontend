<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const STORAGE_KEY = 'patipets_shelter_onboarding_seen'
const router = useRouter()
const isOpen = ref(false)
const dismissed = ref(false)

const checklist = [
  { key: 'animal', icon: '🐾', title: 'Registra tu primer animal', desc: 'Publica una ficha con foto, historia y características.' },
  { key: 'convocatoria', icon: '📢', title: 'Crea tu primera convocatoria', desc: 'Publica oportunidades de voluntariado para tu comunidad.' },
  { key: 'alerta', icon: '🆘', title: 'Emite una alerta urgente', desc: 'Informa a la comunidad sobre necesidades críticas (insumos, atención médica).' },
]

onMounted(() => {
  const seen = localStorage.getItem(STORAGE_KEY)
  if (!seen) {
    setTimeout(() => { isOpen.value = true }, 600)
  }
})

function close() {
  isOpen.value = false
  dismissed.value = true
  localStorage.setItem(STORAGE_KEY, new Date().toISOString())
}

function dismissForever() {
  isOpen.value = false
  localStorage.setItem(STORAGE_KEY, 'dismissed')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="dismissForever"
    >
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg p-7">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <svg class="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h2 class="text-xl font-bold text-heading">¡Felicidades, tu refugio fue aprobado!</h2>
            <p class="text-sm text-dark/60">Estos son los primeros pasos para empezar.</p>
          </div>
        </div>

        <ul class="space-y-3 my-5">
          <li
            v-for="(item, i) in checklist"
            :key="item.key"
            class="flex items-start gap-3 p-3 rounded-lg border border-muted/50 bg-cream/30"
          >
            <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center text-xl border border-muted shrink-0">
              {{ item.icon }}
            </div>
            <div class="flex-1">
              <p class="text-sm font-semibold text-heading">{{ i + 1 }}. {{ item.title }}</p>
              <p class="text-xs text-dark/60 mt-0.5">{{ item.desc }}</p>
            </div>
          </li>
        </ul>

        <div class="flex items-center justify-between gap-3 pt-2">
          <button
            class="text-sm text-dark/60 hover:text-dark transition-colors"
            @click="dismissForever"
          >
            No mostrar de nuevo
          </button>
          <button
            class="bg-olive text-white font-semibold text-sm rounded-md px-5 py-2 hover:opacity-90 transition-opacity"
            @click="close"
          >
            Empezar
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
