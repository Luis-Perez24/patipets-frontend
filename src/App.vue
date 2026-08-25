<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppNav from '@/components/layout/AppNav.vue'
import AppFooter from '@/components/layout/AppFooter.vue'

const auth = useAuthStore()
const route = useRoute()
onMounted(() => {
  auth.ensureSession()

  // Precarga en tiempo ocioso el chunk de la ficha de animal: es la vista a
  // la que casi cualquier visitante navega desde el catálogo. Sin esto, el
  // primer clic dispara la descarga del chunk recién en ese momento, y en
  // una conexión con latencia real la navegación se siente "congelada" en
  // el catálogo (con el scroll donde estaba) antes de saltar al detalle.
  const prefetchAnimalDetail = () => import('@/views/public/AnimalDetailView.vue')
  if ('requestIdleCallback' in window) {
    requestIdleCallback(prefetchAnimalDetail)
  } else {
    setTimeout(prefetchAnimalDetail, 1000)
  }
})
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <AppNav />
    <router-view class="flex-1" />
    <AppFooter v-if="!route.path.startsWith('/panel-admin') && !route.path.startsWith('/panel-refugio')" />
  </div>
</template>
