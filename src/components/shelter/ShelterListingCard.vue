<script setup>
import { useRouter } from 'vue-router'

const props = defineProps({
  shelter: { type: Object, required: true },
})

const router = useRouter()

function goToDetail() {
  router.push(`/refugio/${props.shelter.id}`)
}
</script>

<template>
  <div class="bg-white rounded-2xl shadow-sm border border-muted overflow-hidden flex flex-col hover:shadow-md transition-shadow">
    <div class="h-36 bg-gradient-to-br from-olive/20 to-olive/5 flex items-center justify-center relative overflow-hidden">
      <img
        v-if="shelter.photo"
        :src="shelter.photo"
        :alt="shelter.name"
        class="w-full h-full object-cover"
      />
      <span v-else class="text-olive/30 text-6xl font-bold">{{ shelter.initial }}</span>
      <div class="absolute top-3 right-3 bg-olive/90 text-white text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm">
        Cap. {{ shelter.capacity }}
      </div>
    </div>

    <div class="p-5 flex flex-col gap-4 flex-1">
      <div>
        <h3 class="text-lg font-bold text-heading">{{ shelter.name }}</h3>
        <p class="text-sm text-dark/70 mt-0.5">{{ shelter.location }}, {{ shelter.region }}</p>
      </div>

      <p class="text-sm text-dark/80 leading-relaxed line-clamp-3">{{ shelter.description }}</p>

      <div class="h-px bg-muted" />

      <div class="flex flex-col gap-2.5">
        <div class="flex items-center gap-2.5 text-sm text-dark">
          <svg class="w-3.5 h-3.5 shrink-0 text-olive/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>{{ shelter.address }}</span>
        </div>
        <div class="flex items-center gap-2.5 text-sm text-dark">
          <svg class="w-3.5 h-3.5 shrink-0 text-olive/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          <span>{{ shelter.phone }}</span>
        </div>
        <div class="flex items-center gap-2.5 text-sm text-dark">
          <svg class="w-3.5 h-3.5 shrink-0 text-olive/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <span>{{ shelter.email }}</span>
        </div>
        <div class="flex items-center gap-2.5 text-sm text-dark">
          <svg class="w-3.5 h-3.5 shrink-0 text-olive/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Desde {{ shelter.foundedYear }}</span>
        </div>
      </div>

      <button
        class="mt-auto w-full bg-olive text-white font-medium text-sm rounded-md py-2.5 px-4 transition-opacity duration-200 hover:opacity-90"
        @click="goToDetail"
      >
        Ver refugio
      </button>
    </div>
  </div>
</template>
