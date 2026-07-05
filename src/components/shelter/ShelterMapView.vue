<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

const props = defineProps({
  shelters: { type: Array, required: true },
})

const router = useRouter()
const mapEl = ref(null)
let map = null
let markersLayer = null

function buildPopup(shelter) {
  const desc = shelter.description
    ? `<p class="text-xs text-dark/70 mt-2 line-clamp-3">${escapeHtml(shelter.description)}</p>`
    : ''
  const phone = shelter.phone
    ? `<a href="tel:${escapeHtml(shelter.phone)}" class="text-xs text-olive hover:underline">${escapeHtml(shelter.phone)}</a>`
    : '<span class="text-xs text-dark/40">—</span>'
  const email = shelter.email
    ? `<a href="mailto:${escapeHtml(shelter.email)}" class="text-xs text-olive hover:underline break-all">${escapeHtml(shelter.email)}</a>`
    : '<span class="text-xs text-dark/40">—</span>'

  return `
    <div class="font-jakarta" style="min-width: 220px; max-width: 260px;">
      <h3 class="font-bold text-heading text-base">${escapeHtml(shelter.name)}</h3>
      <p class="text-xs text-dark/60 mt-0.5">${escapeHtml(shelter.address || '')}</p>
      <p class="text-xs text-dark/60">${escapeHtml(shelter.region || '')}</p>
      ${desc}
      <div class="flex flex-col gap-1 mt-3 pt-2 border-t border-muted">
        <div class="flex items-center gap-1.5">
          <span class="text-xs text-dark/50 w-12">Tel:</span>${phone}
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-xs text-dark/50 w-12">Email:</span>${email}
        </div>
      </div>
      <button
        data-shelter-id="${escapeHtml(shelter.id)}"
        class="go-to-detail mt-3 w-full bg-olive text-white text-xs font-semibold py-2 rounded-md hover:opacity-90 transition-opacity"
      >
        Ver refugio
      </button>
    </div>
  `
}

function escapeHtml(str) {
  if (str == null) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function plotShelters() {
  if (!map) return
  if (markersLayer) {
    markersLayer.clearLayers()
  } else {
    markersLayer = L.layerGroup().addTo(map)
  }

  const valid = props.shelters.filter(
    (s) => s.latitud != null && s.longitud != null && (s.latitud !== 0 || s.longitud !== 0),
  )

  const bounds = []
  for (const shelter of valid) {
    const lat = Number(shelter.latitud)
    const lon = Number(shelter.longitud)
    if (Number.isNaN(lat) || Number.isNaN(lon)) continue
    const marker = L.marker([lat, lon])
    marker.bindPopup(buildPopup(shelter), { maxWidth: 280 })
    marker.addTo(markersLayer)
    bounds.push([lat, lon])
  }

  if (bounds.length > 0) {
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 })
  }

  map.on('popupopen', (e) => {
    const btn = e.popup.getElement()?.querySelector('.go-to-detail')
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = 'true'
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-shelter-id')
        if (id) router.push(`/refugio/${id}`)
      })
    }
  })
}

onMounted(() => {
  if (!mapEl.value) return
  map = L.map(mapEl.value, {
    center: [-39.8, -73.0],
    zoom: 5,
    scrollWheelZoom: true,
  })
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map)
  plotShelters()
})

watch(
  () => props.shelters,
  () => plotShelters(),
  { deep: true },
)

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<template>
  <div class="w-full">
    <div
      ref="mapEl"
      class="w-full h-[520px] rounded-xl border border-muted overflow-hidden bg-muted/30"
    />
    <p v-if="shelters.length === 0" class="text-sm text-dark/60 text-center mt-4">
      No hay refugios aprobados para mostrar en el mapa.
    </p>
    <p
      v-else-if="shelters.filter(s => s.latitud != null && s.longitud != null && (s.latitud !== 0 || s.longitud !== 0)).length === 0"
      class="text-sm text-dark/60 text-center mt-4"
    >
      Los refugios aún no tienen ubicación georreferenciada.
    </p>
  </div>
</template>
