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
const activeScreenPos = ref({ x: 0, y: 0 })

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

function openMarker(group, evt) {
  active.value = group
  const rect = containerRef.value?.getBoundingClientRect()
  activeScreenPos.value = {
    x: evt.clientX - (rect?.left ?? 0),
    y: evt.clientY - (rect?.top ?? 0),
  }
}

function closePopup() {
  active.value = null
}

function goToShelter(id) {
  router.push(`/refugio/${id}`)
}

onMounted(() => {
  resetView()
})
</script>

<template>
  <div class="w-full">
    <div
      ref="containerRef"
      class="relative w-full h-[520px] rounded-xl border border-muted overflow-hidden bg-gradient-to-b from-cream to-muted/40 select-none"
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
            :cx="group.x"
            :cy="group.y"
            :r="1.1 / Math.sqrt(zoom)"
            fill="#c8622f"
            stroke="white"
            :stroke-width="0.25 / Math.sqrt(zoom)"
            class="cursor-pointer"
            @click="openMarker(group, $event)"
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

      <div
        v-if="active"
        class="absolute z-10 font-jakarta"
        :style="{
          left: `${Math.min(activeScreenPos.x + 12, (containerRef?.clientWidth ?? 999) - 260)}px`,
          top: `${Math.max(activeScreenPos.y - 12, 8)}px`,
        }"
      >
        <div class="bg-white rounded-xl shadow-lg border border-muted p-3" style="min-width: 220px; max-width: 260px;">
          <button
            class="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-heading text-white text-xs flex items-center justify-center shadow"
            @click="closePopup"
          >
            ✕
          </button>

          <template v-if="active.items.length === 1">
            <div class="flex items-center gap-2">
              <div
                v-if="!active.items[0].photo"
                class="w-9 h-9 rounded-full bg-olive/20 text-olive font-bold flex items-center justify-center text-sm shrink-0"
              >
                {{ active.items[0].name?.[0]?.toUpperCase() }}
              </div>
              <img
                v-else
                :src="active.items[0].photo"
                class="w-9 h-9 rounded-full object-cover shrink-0"
                alt=""
              />
              <div class="min-w-0">
                <h3 class="font-bold text-heading text-sm truncate">{{ active.items[0].name }}</h3>
                <p class="text-xs text-dark/60 truncate">{{ active.items[0].comuna || active.items[0].region }}</p>
              </div>
            </div>
            <button
              class="mt-3 w-full bg-olive text-white text-xs font-semibold py-2 rounded-md hover:opacity-90 transition-opacity"
              @click="goToShelter(active.items[0].id)"
            >
              Ver refugio
            </button>
          </template>

          <template v-else>
            <h3 class="font-bold text-heading text-sm mb-2">{{ active.items.length }} refugios acá</h3>
            <ul class="flex flex-col gap-1 max-h-40 overflow-y-auto">
              <li v-for="s in active.items" :key="s.id">
                <button
                  class="w-full text-left text-xs text-dark hover:text-olive px-2 py-1.5 rounded-md hover:bg-cream transition-colors truncate"
                  @click="goToShelter(s.id)"
                >
                  {{ s.name }}
                </button>
              </li>
            </ul>
          </template>
        </div>
      </div>
    </div>

    <p v-if="shelters.length === 0" class="text-sm text-dark/60 text-center mt-4">
      No hay refugios aprobados para mostrar en el mapa.
    </p>
    <p v-else-if="validShelters.length === 0" class="text-sm text-dark/60 text-center mt-4">
      Los refugios aún no tienen ubicación georreferenciada.
    </p>
  </div>
</template>
