<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import { useRepositories } from '@/composables/useRepositories'

const route = useRoute()
const { shelter: repo } = useRepositories()

const request = ref(null)
const loading = ref(true)
const error = ref('')
const requestId = computed(() => route.query.id)

async function loadRequest() {
  if (!requestId.value) {
    loading.value = false
    return
  }
  try {
    const list = await repo.getMyRequests()
    request.value = Array.isArray(list) ? list.find(r => String(r.id) === String(requestId.value)) : null
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(loadRequest)
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta flex items-center justify-center p-4">
    <div class="bg-white rounded-xl border border-muted shadow-modal max-w-lg w-full p-8 md:p-12 text-center">
      <div class="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
        <svg class="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-heading">Solicitud enviada</h1>
      <p class="text-dark/70 mt-3 leading-relaxed">
        Hemos recibido tu solicitud de registro de refugio. Un administrador revisará la información
        y te notificaremos cuando sea aprobada.
      </p>

      <div v-if="request" class="mt-6 bg-olive/5 border border-olive/20 rounded-lg p-4 text-left text-sm">
        <p class="text-dark/60 text-xs">Tu solicitud</p>
        <p class="font-semibold text-heading mt-1">{{ request.name }}</p>
        <p class="text-dark/70 text-xs mt-1">
          <span v-if="request.region">{{ request.region }}<span v-if="request.comuna"> · {{ request.comuna }}</span></span>
        </p>
      </div>

      <div v-if="loading" class="mt-4 flex justify-center">
        <AppSpinner size="sm" />
      </div>

      <div class="flex flex-col gap-3 mt-8">
        <router-link
          :to="requestId ? `/perfil?tab=shelter&id=${requestId}` : '/perfil'"
          class="w-full bg-olive text-white font-medium text-sm rounded-md py-3 hover:opacity-90 transition-opacity"
        >
          Ver estado de mi solicitud
        </router-link>
        <router-link
          to="/"
          class="w-full border border-muted text-dark font-medium text-sm rounded-md py-3 hover:bg-muted transition-colors"
        >
          Ir al inicio
        </router-link>
      </div>
    </div>
  </main>
</template>
