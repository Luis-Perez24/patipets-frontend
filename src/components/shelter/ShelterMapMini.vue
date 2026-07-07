<script setup>
import { computed, ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  label: { type: String, default: 'Ubicación del refugio' },
})

const hasCoords = computed(() => props.lat != null && props.lng != null && !isNaN(props.lat) && !isNaN(props.lng))

const containerRef = ref(null)
let map = null

function initMap() {
  if (!hasCoords.value || !containerRef.value) return
  
  const lat = Number(props.lat)
  const lng = Number(props.lng)

  map = L.map(containerRef.value, {
    center: [lat, lng],
    zoom: 14,
    zoomControl: false,
    scrollWheelZoom: false,
    dragging: true,
  })

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(map)

  const icon = L.divIcon({
    html: `<div style="background-color:#5b6d35; border-radius:50%; width:16px; height:16px; border:2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    className: 'custom-mini-icon',
    iconSize: L.point(16, 16)
  })

  const marker = L.marker([lat, lng], { icon }).addTo(map)
  if (props.label) {
    marker.bindTooltip(props.label, { permanent: true, direction: 'top', offset: [0, -8], className: 'font-semibold text-xs text-heading border-muted' }).openTooltip()
  }
}

watch([() => props.lat, () => props.lng], async () => {
  if (map) {
    map.remove()
    map = null
  }
  await nextTick()
  if (hasCoords.value) {
    initMap()
  }
})

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<template>
  <div class="bg-white rounded-xl border border-muted p-4">
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-sm font-semibold text-heading">Ubicación</h3>
      <router-link
        v-if="hasCoords"
        :to="{ path: '/refugios', query: { tab: 'mapa' } }"
        class="text-xs text-olive font-medium hover:underline"
      >
        Ver en mapa completo
      </router-link>
    </div>

    <div v-if="hasCoords" class="relative w-full bg-olive/5 rounded-lg overflow-hidden z-0 border border-muted" style="aspect-ratio: 15 / 8">
      <div ref="containerRef" class="w-full h-full"></div>
    </div>

    <div v-else class="text-center py-8 text-sm text-dark/50 bg-olive/5 rounded-lg border border-muted" style="aspect-ratio: 15 / 8; display: flex; flex-direction: column; justify-content: center;">
      <p>Este refugio aún no tiene ubicación registrada.</p>
      <p class="text-xs mt-1">Pídele al refugio que actualice su dirección.</p>
    </div>
  </div>
</template>

<style scoped>
.leaflet-container {
  font-family: inherit;
  z-index: 1;
}
</style>
