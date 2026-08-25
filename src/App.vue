<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppNav from '@/components/layout/AppNav.vue'
import AppFooter from '@/components/layout/AppFooter.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

// El recorrido público típico de un visitante: home -> catálogo -> ficha de
// animal o de refugio, más los puntos de entrada de auth. Se deja afuera a
// propósito todo lo que vive detrás de `beforeEnter` (paneles, perfil,
// adoptar/apadrinar...): son vistas más pesadas y no todo visitante llega a
// necesitarlas, así que precargarlas de más solo gasta ancho de banda sin
// beneficio real.
const PUBLIC_ROUTES = [
  { name: 'home' },
  { name: 'catalogo' },
  { name: 'refugios' },
  // Llevan :id en la ruta — `router.resolve` lo exige para resolver, pero
  // acá nunca se navega de verdad con este valor, solo se usa para llegar
  // al `components` de la ruta y disparar su import.
  { name: 'shelter-detail', params: { id: '_' } },
  { name: 'animal-detail', params: { id: '_' } },
  { name: 'acerca' },
  { name: 'contacto' },
  { name: 'login' },
  { name: 'registro' },
]

onMounted(() => {
  auth.ensureSession()

  // Cada ruta lazy (`() => import(...)`) recién descarga su chunk JS al
  // navegar por primera vez. En una conexión con latencia real esa descarga
  // se siente como que la página quedó "congelada" donde estaba scrolleada
  // antes de saltar de golpe al destino — no es que el scroll a inicio
  // falle, es que tarda en llegar a dispararse. Precargando en tiempo
  // ocioso los chunks de todo el recorrido público, para cuando el usuario
  // realmente hace clic el chunk ya está en caché y la navegación (con su
  // scroll a inicio) pasa de inmediato.
  const prefetchPublicRoutes = () => {
    PUBLIC_ROUTES.forEach((location) => {
      let resolved
      try {
        resolved = router.resolve(location)
      } catch {
        return
      }
      resolved.matched.forEach((record) => {
        const loader = record.components?.default
        if (typeof loader === 'function') loader().catch(() => {})
      })
    })
  }
  if ('requestIdleCallback' in window) {
    requestIdleCallback(prefetchPublicRoutes)
  } else {
    setTimeout(prefetchPublicRoutes, 1000)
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
