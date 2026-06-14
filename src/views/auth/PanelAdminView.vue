<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import SolicitudesPendientesTab from '@/components/admin/SolicitudesPendientesTab.vue'

const auth = useAuthStore()
const activeTab = ref('solicitudes')

const TABS = [
  { key: 'solicitudes', label: 'Solicitudes' },
]

const TAB_CLASS = (key) => [
  'px-5 py-2.5 text-sm font-medium rounded-full transition-colors',
  activeTab.value === key
    ? 'bg-olive text-white'
    : 'text-dark/70 hover:text-dark hover:bg-[#e5e2df]',
].join(' ')
</script>

<template>
  <div class="min-h-screen bg-[#f5f3f0] pb-12">
    <div class="bg-white border-b border-[#e5e2df]">
      <div class="max-w-6xl mx-auto px-4 pt-6 pb-0">
        <div class="flex items-center gap-4 mb-4">
          <div class="w-14 h-14 rounded-full bg-olive flex items-center justify-center text-white text-xl font-bold shrink-0">
            A
          </div>
          <div>
            <h1 class="text-2xl font-bold text-[#1c1b1a]">Panel de Administración</h1>
            <p class="text-sm text-dark/60">Gestiona solicitudes de refugio y usuarios de la plataforma</p>
          </div>
        </div>

        <nav class="flex gap-2 pb-2">
          <button
            v-for="tab in TABS"
            :key="tab.key"
            :class="TAB_CLASS(tab.key)"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </nav>
      </div>
    </div>

    <div class="max-w-6xl mx-auto px-4 pt-6">
      <SolicitudesPendientesTab v-if="activeTab === 'solicitudes'" />
    </div>
  </div>
</template>
