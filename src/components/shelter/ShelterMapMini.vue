<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
  label: { type: String, default: 'Ubicación del refugio' },
})

const hasCoords = computed(() => props.lat != null && props.lng != null && !isNaN(props.lat) && !isNaN(props.lng))

const latClamped = computed(() => Math.max(-90, Math.min(90, props.lat ?? 0)))
const lngClamped = computed(() => Math.max(-180, Math.min(180, props.lng ?? 0)))

const PROJECTION = {
  width: 600,
  height: 320,
}

function projectX(lng) {
  return ((lng + 180) / 360) * PROJECTION.width
}

function projectY(lat) {
  const sinLat = Math.sin((lat * Math.PI) / 180)
  return PROJECTION.height / 2 - (lng => (Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * PROJECTION.width)(lat) * (PROJECTION.height / PROJECTION.width)
}

const mapPath = computed(() => {
  const parts = []
  const segments = 60
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const lat = 90 - t * 180
    const x = projectX(-180)
    const y = projectY(lat)
    parts.push(i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`)
  }
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const lat = -90 + t * 180
    const x = projectX(180)
    const y = projectY(lat)
    parts.push(`L ${x} ${y}`)
  }
  parts.push('Z')
  return parts.join(' ')
})

const pin = computed(() => {
  if (!hasCoords.value) return null
  return {
    x: projectX(lngClamped.value),
    y: projectY(latClamped.value),
  }
})

const showFallback = ref(!hasCoords.value)
</script>

<template>
  <div class="bg-white rounded-xl border border-muted p-4">
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-sm font-semibold text-heading">Ubicación</h3>
      <a
        v-if="hasCoords"
        :href="`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`"
        target="_blank"
        rel="noopener"
        class="text-xs text-olive font-medium hover:underline"
      >
        Ver en mapa completo
      </a>
    </div>

    <div v-if="hasCoords" class="relative w-full bg-olive/5 rounded-lg overflow-hidden" style="aspect-ratio: 15 / 8">
      <svg viewBox="0 0 600 320" class="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-label="Mapa de ubicación">
        <defs>
          <pattern id="mini-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#d4cab8" stroke-width="0.5" opacity="0.4" />
          </pattern>
        </defs>
        <rect width="600" height="320" fill="#f5f1e8" />
        <rect width="600" height="320" fill="url(#mini-grid)" />
        <path :d="mapPath" fill="#e8e1c8" stroke="#b5a78e" stroke-width="0.8" />
        <line x1="0" y1="160" x2="600" y2="160" stroke="#b5a78e" stroke-width="0.5" stroke-dasharray="4 4" />
        <line x1="300" y1="0" x2="300" y2="320" stroke="#b5a78e" stroke-width="0.5" stroke-dasharray="4 4" />
        <g v-if="pin">
          <circle :cx="pin.x" :cy="pin.y" r="18" fill="#5b6d35" fill-opacity="0.15" />
          <circle :cx="pin.x" :cy="pin.y" r="9" fill="#5b6d35" fill-opacity="0.3" />
          <circle :cx="pin.x" :cy="pin.y" r="5" fill="#5b6d35" />
          <text :x="pin.x + 12" :y="pin.y - 8" font-size="11" font-weight="600" fill="#1a2a0a">{{ label }}</text>
        </g>
      </svg>
    </div>

    <div v-else class="text-center py-8 text-sm text-dark/50">
      <p>Este refugio aún no tiene ubicación registrada.</p>
      <p class="text-xs mt-1">Pídele al refugio que actualice su dirección.</p>
    </div>
  </div>
</template>
