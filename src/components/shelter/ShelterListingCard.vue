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
  <div class="group bg-white rounded-3xl border border-black/5 overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 hover:border-olive/20 transition-all duration-300">
    <div class="h-44 bg-gradient-to-br from-olive/10 to-cream flex items-center justify-center relative overflow-hidden">
      <img
        v-if="shelter.photo"
        :src="shelter.photo"
        :alt="shelter.name"
        loading="lazy"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
      />
      <span v-else class="text-olive/30 text-7xl font-bold font-display tracking-tighter">{{ shelter.initial }}</span>
      
      <div class="absolute top-4 right-4 bg-white/90 text-dark text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
        Cap. {{ shelter.capacity }}
      </div>
    </div>

    <div class="p-6 flex flex-col gap-5 flex-1 relative bg-white">
      <div>
        <h3 class="text-xl font-extrabold text-heading group-hover:text-olive transition-colors leading-tight">{{ shelter.name }}</h3>
        <p class="text-sm text-dark/60 mt-1 flex items-center gap-1.5">
          <svg class="w-3.5 h-3.5 text-olive/80 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span class="truncate">{{ shelter.location }}, {{ shelter.region }}</span>
        </p>
      </div>

      <p v-if="shelter.description" class="text-sm text-dark/70 leading-relaxed line-clamp-2">{{ shelter.description }}</p>

      <div class="h-px bg-muted/40 w-full my-1 mt-auto" />

      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-3 text-sm text-dark/80">
          <div class="w-7 h-7 rounded-full bg-olive/10 flex items-center justify-center shrink-0">
            <svg class="w-3.5 h-3.5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>
          <span class="truncate">{{ shelter.phone }}</span>
        </div>
        <div class="flex items-center gap-3 text-sm text-dark/80">
          <div class="w-7 h-7 rounded-full bg-olive/10 flex items-center justify-center shrink-0">
            <svg class="w-3.5 h-3.5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <span class="truncate">{{ shelter.email }}</span>
        </div>
      </div>

      <button
        class="mt-3 w-full bg-olive text-white shadow-sm hover:shadow-md hover:bg-olive/90 font-bold text-sm rounded-xl py-3 px-4 transition-all duration-300"
        @click="goToDetail"
      >
        Conocer Refugio
      </button>
    </div>
  </div>
</template>
