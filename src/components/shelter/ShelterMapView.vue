<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import chileOutline from '@/assets/chile-outline.json'
import { projectLonLat, computeBounds } from '@/utils/chileProjection'

const props = defineProps({
  shelters: { type: Array, required: true },
})

const router = useRouter()
const containerRef = ref(null)
const svgRef = ref(null)

const zoom = ref(1)
const pan = ref({ x: 0, y: 0 })
const dragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const panStart = ref({ x: 0, y: 0 })
const active = ref(null)

const PADDING = 6

const projectedOutline = computed(() =>
  chileOutline.map((ring) => ring.map(([lon, lat]) => projectLonLat(lon, lat))),
)

const outlineBounds = computed(() => computeBounds(projectedOutline.value.flat()))

const baseViewBox = computed(() => {
  const b = outlineBounds.value
  const x0 = b.minX - PADDING
  const y0 = b.minY - PADDING
  const w0 = b.maxX - b.minX + PADDING * 2
  const h0 = b.maxY - b.minY + PADDING * 2
  return { x0, y0, w0, h0 }
})

const currentViewBox = computed(() => {
  const { x0, y0, w0, h0 } = baseViewBox.value
  const w = w0 / zoom.value
  const h = h0 / zoom.value
  return {
    x: x0 + pan.value.x,
    y: y0 + pan.value.y,
    w,
    h,
  }
})

const viewBoxString = computed(() => {
  const v = currentViewBox.value
  return `${v.x} ${v.y} ${v.w} ${v.h}`
})

function buildPathData() {
  return projectedOutline.value
    .map((ring) => {
      if (ring.length === 0) return ''
      const [first, ...rest] = ring
      const moveTo = `M${first.x},${first.y}`
      const lines = rest.map((p) => `L${p.x},${p.y}`).join('')
      return `${moveTo}${lines}Z`
    })
    .join(' ')
}

const pathData = computed(() => buildPathData())

const validShelters = computed(() =>
  props.shelters.filter(
    (s) => s.latitud != null && s.longitud != null && (s.latitud !== 0 || s.longitud !== 0),
  ),
)

const projectedShelters = computed(() =>
  validShelters.value.map((s) => ({
    ...s,
    ...projectLonLat(Number(s.longitud), Number(s.latitud)),
  })),
)

const pixelsPerUnit = computed(() => {
  const el = containerRef.value
  if (!el) return 1
  const width = el.clientWidth || 1
  return width / currentViewBox.value.w
})

const CLUSTER_RADIUS_PX = 26

const clusters = computed(() => {
  const points = projectedShelters.value
  const thresholdUnits = CLUSTER_RADIUS_PX / (pixelsPerUnit.value || 1)
  const groups = []
  for (const point of points) {
    let target = null
    for (const group of groups) {
      const dx = group.x - point.x
      const dy = group.y - point.y
      if (Math.sqrt(dx * dx + dy * dy) <= thresholdUnits) {
        target = group
        break
      }
    }
    if (target) {
      target.items.push(point)
      target.x = target.items.reduce((sum, p) => sum + p.x, 0) / target.items.length
      target.y = target.items.reduce((sum, p) => sum + p.y, 0) / target.items.length
    } else {
      groups.push({ x: point.x, y: point.y, items: [point] })
    }
  }
  return groups
})

function clampZoom(z) {
  return Math.min(10, Math.max(1, z))
}

function screenToUser(clientX, clientY) {
  const svg = svgRef.value
  if (!svg) return { x: 0, y: 0 }
  const pt = svg.createSVGPoint()
  pt.x = clientX
  pt.y = clientY
  const ctm = svg.getScreenCTM()
  if (!ctm) return { x: 0, y: 0 }
  const transformed = pt.matrixTransform(ctm.inverse())
  return { x: transformed.x, y: transformed.y }
}

function onWheel(e) {
  active.value = null
  const before = screenToUser(e.clientX, e.clientY)
  const factor = e.deltaY < 0 ? 1.2 : 1 / 1.2
  zoom.value = clampZoom(zoom.value * factor)
  const after = screenToUser(e.clientX, e.clientY)
  pan.value = {
    x: pan.value.x + (before.x - after.x),
    y: pan.value.y + (before.y - after.y),
  }
}

function onPointerDown(e) {
  dragging.value = true
  active.value = null
  dragStart.value = { x: e.clientX, y: e.clientY }
  panStart.value = { ...pan.value }
  e.target.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e) {
  if (!dragging.value) return
  const dxScreen = e.clientX - dragStart.value.x
  const dyScreen = e.clientY - dragStart.value.y
  const ppu = pixelsPerUnit.value || 1
  pan.value = {
    x: panStart.value.x - dxScreen / ppu,
    y: panStart.value.y - dyScreen / ppu,
  }
}

function onPointerUp() {
  dragging.value = false
}

function zoomBy(factor) {
  const el = containerRef.value
  const cx = el ? el.clientWidth / 2 : 0
  const cy = el ? el.clientHeight / 2 : 0
  const rect = el?.getBoundingClientRect()
  const clientX = (rect?.left ?? 0) + cx
  const clientY = (rect?.top ?? 0) + cy
  const before = screenToUser(clientX, clientY)
  zoom.value = clampZoom(zoom.value * factor)
  const after = screenToUser(clientX, clientY)
  pan.value = {
    x: pan.value.x + (before.x - after.x),
    y: pan.value.y + (before.y - after.y),
  }
}

function resetView() {
  zoom.value = 1
  pan.value = { x: 0, y: 0 }
  active.value = null
}

function openMarker(group) {
  active.value = active.value === group ? null : group
}

function closePopup() {
  active.value = null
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
  resetView()
})
</script>

<template>
  <div class="w-full flex flex-col lg:flex-row gap-4">
    <div
      ref="containerRef"
      class="relative flex-1 min-w-0 h-[420px] lg:h-[520px] rounded-xl border border-muted overflow-hidden bg-gradient-to-b from-cream to-muted/40 select-none"
    >
      <svg
        ref="svgRef"
        :viewBox="viewBoxString"
        class="w-full h-full touch-none"
        :class="dragging ? 'cursor-grabbing' : 'cursor-grab'"
        @wheel.prevent="onWheel"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointerleave="onPointerUp"
      >
        <path
          :d="pathData"
          fill="url(#chileGradient)"
          stroke="#7a8450"
          stroke-width="0.15"
          stroke-linejoin="round"
        />
        <defs>
          <linearGradient id="chileGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#a8b47a" />
            <stop offset="100%" stop-color="#7a8450" />
          </linearGradient>
        </defs>

        <g v-for="(group, idx) in clusters" :key="idx">
          <circle
            :cx="group.x"
            :cy="group.y"
            :r="(group.items.length > 1 ? 1.4 : 1.1) / Math.sqrt(zoom)"
            fill="#3d3416"
            fill-opacity="0.18"
            class="pointer-events-none"
          >
            <animate
              attributeName="r"
              :values="`${(group.items.length > 1 ? 1.4 : 1.1) / Math.sqrt(zoom)};${(group.items.length > 1 ? 2.2 : 1.8) / Math.sqrt(zoom)};${(group.items.length > 1 ? 1.4 : 1.1) / Math.sqrt(zoom)}`"
              dur="2.4s"
              repeatCount="indefinite"
            />
          </circle>
          <circle
            v-if="active === group"
            :cx="group.x"
            :cy="group.y"
            :r="2.1 / Math.sqrt(zoom)"
            fill="none"
            stroke="#c8622f"
            :stroke-width="0.2 / Math.sqrt(zoom)"
            stroke-opacity="0.6"
            class="pointer-events-none"
          />
          <circle
            :cx="group.x"
            :cy="group.y"
            :r="1.1 / Math.sqrt(zoom)"
            :fill="active === group ? '#a84e22' : '#c8622f'"
            stroke="white"
            :stroke-width="(active === group ? 0.35 : 0.25) / Math.sqrt(zoom)"
            class="cursor-pointer"
            @click="openMarker(group)"
          />
          <text
            v-if="group.items.length > 1"
            :x="group.x"
            :y="group.y + 0.4 / Math.sqrt(zoom)"
            text-anchor="middle"
            :font-size="1.1 / Math.sqrt(zoom)"
            fill="white"
            font-weight="700"
            class="pointer-events-none select-none"
          >
            {{ group.items.length }}
          </text>
        </g>
      </svg>

      <div class="absolute right-3 bottom-3 flex flex-col gap-1.5">
        <button
          class="w-8 h-8 rounded-md bg-white shadow border border-muted text-heading font-bold hover:bg-cream transition-colors"
          @click="zoomBy(1.4)"
        >
          +
        </button>
        <button
          class="w-8 h-8 rounded-md bg-white shadow border border-muted text-heading font-bold hover:bg-cream transition-colors"
          @click="zoomBy(1 / 1.4)"
        >
          −
        </button>
        <button
          class="w-8 h-8 rounded-md bg-white shadow border border-muted text-heading text-xs hover:bg-cream transition-colors"
          title="Restablecer vista"
          @click="resetView"
        >
          ⤾
        </button>
      </div>

      <p v-if="shelters.length === 0" class="absolute inset-0 flex items-center justify-center text-sm text-dark/60 text-center px-6">
        No hay refugios aprobados para mostrar en el mapa.
      </p>
      <p v-else-if="validShelters.length === 0" class="absolute inset-0 flex items-center justify-center text-sm text-dark/60 text-center px-6">
        Los refugios aún no tienen ubicación georreferenciada.
      </p>
    </div>

    <aside
      class="w-full lg:w-80 shrink-0 h-[420px] lg:h-[520px] rounded-xl border border-muted bg-white overflow-hidden flex flex-col font-jakarta"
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
            class="w-7 h-7 shrink-0 rounded-full bg-cream text-heading text-xs flex items-center justify-center hover:bg-muted/60 transition-colors"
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
              class="mt-3 w-full bg-olive text-white text-xs font-semibold py-2 rounded-md hover:opacity-90 transition-opacity"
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
