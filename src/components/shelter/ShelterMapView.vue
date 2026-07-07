<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import 'leaflet.markercluster'

const props = defineProps({
  shelters: { type: Array, required: true },
})

const router = useRouter()
const containerRef = ref(null)
let map = null
let markerCluster = null

const active = ref(null)

const validShelters = computed(() =>
  props.shelters.filter(
    (s) => s.latitud != null && s.longitud != null && (s.latitud !== 0 || s.longitud !== 0),
  ),
)

function initMap() {
  map = L.map(containerRef.value, {
    center: [-35.6751, -71.5430],
    zoom: 4,
    minZoom: 3,
    scrollWheelZoom: true
  })

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(map)

  markerCluster = L.markerClusterGroup({
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: true,
    maxClusterRadius: 40,
    iconCreateFunction: function(cluster) {
      const count = cluster.getChildCount()
      return L.divIcon({
        html: `<div style="background-color:#c8622f; color:white; border-radius:50%; width:32px; height:32px; display:flex; align-items:center; justify-content:center; font-weight:bold; border:2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">${count}</div>`,
        className: 'custom-cluster-icon',
        iconSize: L.point(32, 32)
      })
    }
  })
  
  markerCluster.on('clusterclick', (a) => {
    const markers = a.layer.getAllChildMarkers()
    active.value = {
      isCluster: true,
      items: markers.map(m => m.shelterData)
    }
  })

  map.addLayer(markerCluster)
}

function getShelterIcon(isActive) {
  const color = isActive ? '#a84e22' : '#c8622f'
  const size = isActive ? 24 : 20
  return L.divIcon({
    html: `<div style="background-color:${color}; border-radius:50%; width:${size}px; height:${size}px; border:2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); transition: all 0.2s ease;"></div>`,
    className: 'custom-marker-icon',
    iconSize: L.point(size, size)
  })
}

function renderMarkers(fit = false) {
  if (!markerCluster) return
  markerCluster.clearLayers()
  
  if (validShelters.value.length === 0) {
    if (map && fit) map.setView([-35.6751, -71.5430], 4)
    return
  }

  const bounds = L.latLngBounds()

  validShelters.value.forEach(s => {
    const lat = Number(s.latitud)
    const lng = Number(s.longitud)
    const isActive = active.value && active.value.items.length === 1 && active.value.items[0].id === s.id
    
    const marker = L.marker([lat, lng], { icon: getShelterIcon(isActive) })
    marker.shelterData = s
    
    marker.on('click', () => {
      if (active.value && active.value.items.length === 1 && active.value.items[0].id === s.id) {
        active.value = null
        renderMarkers(false)
      } else {
        active.value = { isCluster: false, items: [s] }
        renderMarkers(false)
      }
    })
    
    markerCluster.addLayer(marker)
    bounds.extend([lat, lng])
  })

  if (validShelters.value.length > 0 && fit) {
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 })
  }
}

watch(() => props.shelters, () => {
  active.value = null
  renderMarkers(true)
}, { deep: true })

function closePopup() {
  active.value = null
  renderMarkers(false)
}

const regionLabel = computed(() => {
  if (!active.value) return ''
  const names = new Set(active.value.items.map((s) => s.comuna || s.region).filter(Boolean))
  if (names.size === 1) return [...names][0]
  return 'esta zona'
})

function goToShelter(id) {
  router.push(`/refugio/${id}`)
}

onMounted(() => {
  initMap()
  renderMarkers(true)
})

onUnmounted(() => {
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<template>
  <div class="w-full flex flex-col lg:flex-row gap-4">
    <div class="relative flex-1 min-w-0 h-[420px] lg:h-[520px] rounded-xl border border-muted overflow-hidden bg-gradient-to-b from-cream to-muted/40 z-0">
      <div ref="containerRef" class="w-full h-full"></div>
      
      <p v-if="shelters.length === 0" class="absolute inset-0 flex items-center justify-center text-sm text-dark/60 text-center px-6 z-[1000] bg-white/80">
        No hay refugios aprobados para mostrar en el mapa.
      </p>
      <p v-else-if="validShelters.length === 0" class="absolute inset-0 flex items-center justify-center text-sm text-dark/60 text-center px-6 z-[1000] bg-white/80">
        Los refugios aún no tienen ubicación georreferenciada.
      </p>
    </div>

    <aside
      class="w-full lg:w-80 shrink-0 h-[420px] lg:h-[520px] rounded-xl border border-muted bg-white overflow-hidden flex flex-col font-jakarta z-10 relative"
    >
      <template v-if="!active">
        <div class="flex-1 flex flex-col items-center justify-center text-center px-6 gap-2">
          <span class="text-3xl">🗺️</span>
          <p class="text-sm text-dark/60">
            Selecciona un punto en el mapa para ver los refugios de esa zona.
          </p>
        </div>
      </template>

      <template v-else>
        <div class="flex items-center justify-between px-4 py-3 border-b border-muted shrink-0">
          <div class="min-w-0">
            <h3 class="font-bold text-heading text-sm truncate">
              {{ active.items.length > 1 ? `${active.items.length} refugios` : '1 refugio' }}
            </h3>
            <p class="text-xs text-dark/50 truncate">{{ regionLabel }}</p>
          </div>
          <button
            class="w-7 h-7 shrink-0 rounded-full bg-cream text-heading text-xs flex items-center justify-center hover:bg-muted/60 transition-colors cursor-pointer"
            title="Cerrar"
            @click="closePopup"
          >
            ✕
          </button>
        </div>

        <ul class="flex-1 overflow-y-auto divide-y divide-muted/40">
          <li v-for="s in active.items" :key="s.id" class="p-4">
            <div class="flex items-center gap-2.5">
              <div
                v-if="!s.photo"
                class="w-10 h-10 rounded-full bg-olive/20 text-olive font-bold flex items-center justify-center text-sm shrink-0"
              >
                {{ s.name?.[0]?.toUpperCase() }}
              </div>
              <img
                v-else
                :src="s.photo"
                class="w-10 h-10 rounded-full object-cover shrink-0"
                alt=""
              />
              <div class="min-w-0">
                <h4 class="font-bold text-heading text-sm truncate">{{ s.name }}</h4>
                <p class="text-xs text-dark/50 truncate">{{ s.comuna || s.region }}</p>
              </div>
            </div>
            <p class="text-xs text-dark/70 mt-2 line-clamp-2">
              {{ s.description || 'Este refugio aún no agregó una descripción.' }}
            </p>
            <button
              class="mt-3 w-full bg-olive text-white text-xs font-semibold py-2 rounded-md hover:opacity-90 transition-opacity cursor-pointer"
              @click="goToShelter(s.id)"
            >
              Ver refugio
            </button>
          </li>
        </ul>
      </template>
    </aside>
  </div>
</template>

<style scoped>
.leaflet-container {
  font-family: inherit;
  z-index: 1;
}
</style>
