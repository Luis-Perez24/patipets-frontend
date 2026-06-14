<script setup>
defineProps({
  current: { type: Number, required: true },
})

const STEPS = [
  { num: 1, label: 'Información personal' },
  { num: 2, label: 'Estilo de vida' },
  { num: 3, label: 'Acuerdo' },
]
</script>

<template>
  <div class="flex items-center gap-2">
    <template v-for="(s, i) in STEPS" :key="s.num">
      <div class="flex items-center gap-2">
        <div
          :class="[
            'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors',
            current > s.num ? 'bg-olive text-white' :
              current === s.num ? 'bg-olive text-white ring-4 ring-olive/20' :
                'bg-[#e5e2df] text-dark/50',
          ]"
        >
          <svg v-if="current > s.num" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span v-else>{{ s.num }}</span>
        </div>
        <span
          :class="[
            'text-sm font-medium hidden sm:inline transition-colors',
            current >= s.num ? 'text-[#1c1b1a]' : 'text-dark/50',
          ]"
        >
          {{ s.label }}
        </span>
      </div>
      <div
        v-if="i < STEPS.length - 1"
        :class="[
          'flex-1 h-0.5 min-w-8 transition-colors',
          current > s.num ? 'bg-olive' : 'bg-[#e5e2df]',
        ]"
      />
    </template>
  </div>
</template>
