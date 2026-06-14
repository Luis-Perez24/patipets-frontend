<script setup>
import { ref } from 'vue'
import { tabClass } from '@/utils/tabHelper'
import SolicitudesPendientesTab from '@/components/admin/SolicitudesPendientesTab.vue'
import DashboardTab from '@/components/admin/DashboardTab.vue'
import UsuariosTab from '@/components/admin/UsuariosTab.vue'
const activeTab = ref('dashboard')

const TABS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'solicitudes', label: 'Solicitudes' },
  { key: 'usuarios', label: 'Usuarios' },
]


</script>

<template>
  <div class="min-h-screen bg-panel-bg pb-12">
    <div class="bg-white border-b border-muted">
      <div class="max-w-6xl mx-auto px-4 pt-6 pb-0">
        <div class="flex items-center gap-4 mb-4">
          <div class="w-14 h-14 rounded-full bg-olive flex items-center justify-center text-white text-xl font-bold shrink-0">
            A
          </div>
          <div>
            <h1 class="text-2xl font-bold text-heading">Panel de Administración</h1>
            <p class="text-sm text-dark/60">Gestiona solicitudes de refugio y usuarios de la plataforma</p>
          </div>
        </div>

        <nav class="flex gap-2 pb-2">
          <button
            v-for="tab in TABS"
            :key="tab.key"
            :class="tabClass(activeTab, tab.key)"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </nav>
      </div>
    </div>

    <div class="max-w-6xl mx-auto px-4 pt-6">
      <DashboardTab v-if="activeTab === 'dashboard'" />
      <SolicitudesPendientesTab v-if="activeTab === 'solicitudes'" />
      <UsuariosTab v-if="activeTab === 'usuarios'" />
    </div>
  </div>
</template>
