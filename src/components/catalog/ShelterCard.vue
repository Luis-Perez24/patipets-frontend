<script setup>
import { computed } from 'vue'
import { useScrollReveal } from '@/composables/useScrollReveal'
import ShelterMapMini from '@/components/shelter/ShelterMapMini.vue'

const props = defineProps({
  animal: { type: Object, required: true },
})

const shelterFullAddress = computed(() => {
  return [props.animal.shelterAddress, props.animal.shelterComuna, props.animal.shelterRegion]
    .filter(Boolean)
    .join(', ')
})

const mailtoHref = computed(() => {
  const subject = encodeURIComponent(`Consulta sobre ${props.animal.name}`)
  return `mailto:${props.animal.shelterEmail}?subject=${subject}`
})

const hasCoords = computed(() => props.animal.shelterLat != null && props.animal.shelterLng != null)

const { target, visible } = useScrollReveal()
</script>

<template>
  <div
    ref="target"
    class="bg-white rounded-xl border border-muted shadow-card hover:shadow-card-hover p-6 flex flex-col gap-5 transition-all duration-700 ease-brand"
    :class="visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
  >
    <div class="flex flex-col gap-3">
      <span class="text-xs font-semibold tracking-wide text-dark/50 uppercase">Cuidado por</span>

      <div class="flex items-center gap-3">
        <div class="w-14 h-14 rounded-full bg-gradient-to-br from-olive/25 to-olive/5 border border-olive/10 flex items-center justify-center overflow-hidden shrink-0">
          <img
            v-if="animal.shelterPhoto"
            :src="animal.shelterPhoto"
            :alt="animal.shelterName"
            class="w-full h-full object-cover"
          >
          <span v-else class="text-olive font-bold text-xl">{{ animal.shelterName?.[0] }}</span>
        </div>
        <div class="min-w-0">
          <h3 class="text-lg font-bold text-heading leading-tight truncate">{{ animal.shelterName }}</h3>
          <p class="text-sm text-dark/60 truncate">{{ animal.location }}</p>
        </div>
      </div>
    </div>

    <div class="h-px bg-muted" />

    <div class="flex flex-col gap-1">
      <div class="flex items-start gap-3 text-sm text-dark py-2 px-2 -mx-2 rounded-lg">
        <span class="w-7 h-7 rounded-full bg-olive/10 flex items-center justify-center shrink-0">
          <svg class="w-3.5 h-3.5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </span>
        <span class="pt-1">{{ shelterFullAddress }}</span>
      </div>

      <a
        v-if="animal.shelterPhone"
        :href="`tel:${animal.shelterPhone}`"
        class="flex items-center gap-3 text-sm text-dark py-2 px-2 -mx-2 rounded-lg transition-colors duration-200 hover:bg-card-bg hover:text-olive"
      >
        <span class="w-7 h-7 rounded-full bg-olive/10 flex items-center justify-center shrink-0">
          <svg class="w-3.5 h-3.5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
        </span>
        <span>{{ animal.shelterPhone }}</span>
      </a>

      <a
        v-if="animal.shelterEmail"
        :href="mailtoHref"
        class="flex items-center gap-3 text-sm text-dark py-2 px-2 -mx-2 rounded-lg transition-colors duration-200 hover:bg-card-bg hover:text-olive"
      >
        <span class="w-7 h-7 rounded-full bg-olive/10 flex items-center justify-center shrink-0">
          <svg class="w-3.5 h-3.5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </span>
        <span class="truncate">{{ animal.shelterEmail }}</span>
      </a>
    </div>

    <ShelterMapMini
      v-if="hasCoords"
      :lat="animal.shelterLat"
      :lng="animal.shelterLng"
      :label="animal.shelterName"
    />

    <div class="flex flex-col gap-2 pt-1">
      <a
        :href="mailtoHref"
        class="inline-flex items-center justify-center gap-2 w-full bg-muted border border-border-subtle/20 text-heading font-semibold text-sm rounded-md py-2.5 px-4 transition-all duration-200 hover:bg-muted-hover active:scale-[0.98]"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        Preguntar
      </a>
      <router-link
        v-if="animal.shelterId"
        :to="`/refugio/${animal.shelterId}`"
        class="inline-flex items-center justify-center gap-2 w-full bg-olive text-white font-semibold text-sm rounded-md py-2.5 px-4 transition-all duration-200 hover:bg-olive/90 hover:shadow-md active:scale-[0.98]"
      >
        Ver perfil del refugio
      </router-link>
    </div>
  </div>
</template>
