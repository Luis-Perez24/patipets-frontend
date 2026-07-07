<script setup>
import AppAvatar from '@/components/ui/AppAvatar.vue'

defineProps({
  profile: { type: Object, required: true },
})
</script>

<template>
  <div class="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden flex flex-col pb-6 relative">
    <!-- Cover gradient -->
    <div class="w-full h-24 bg-gradient-to-r from-olive/20 to-olive/5 absolute top-0 left-0"></div>
    
    <div class="px-6 flex flex-col items-center mt-12 relative z-10">
      <div class="w-24 h-24 rounded-full border-4 border-white flex items-center justify-center bg-white shadow-sm mb-3">
        <AppAvatar
          :src="profile.avatar"
          :initials="profile.initials"
          :alt="profile.name"
          size="2xl"
          class="bg-olive/10 text-olive w-full h-full"
        />
      </div>

      <h2 class="text-xl font-bold text-heading text-center">{{ profile.name }}</h2>

      <div v-if="profile.region || profile.location" class="mt-1 text-center px-4 text-sm text-dark/70 font-medium leading-snug">
        <svg class="w-3.5 h-3.5 text-dark/40 inline-block -mt-0.5 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span>{{ profile.region ? `${profile.direccion}, ${profile.comuna}, ${profile.region}` : profile.location }}</span>
      </div>
    </div>

    <div class="w-full px-6 mt-6">
      <div class="bg-cream/50 rounded-xl p-4 flex flex-col gap-3.5 border border-black/[0.03]">
        <div class="flex items-center gap-3">
          <div class="w-6 h-6 rounded-md bg-white flex items-center justify-center shadow-sm shrink-0 border border-black/5">
            <svg class="w-3.5 h-3.5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <span class="text-sm font-medium text-dark/80">{{ profile.email }}</span>
        </div>
        <div class="flex items-center gap-3">
          <div class="w-6 h-6 rounded-md bg-white flex items-center justify-center shadow-sm shrink-0 border border-black/5">
            <svg class="w-3.5 h-3.5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>
          <span class="text-sm font-medium text-dark/80">{{ profile.phone }}</span>
        </div>
        <div class="flex items-center gap-3">
          <div class="w-6 h-6 rounded-md bg-white flex items-center justify-center shadow-sm shrink-0 border border-black/5">
            <svg class="w-3.5 h-3.5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span class="text-sm font-medium text-dark/80">Miembro desde {{ profile.joinYear }}</span>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap gap-2 justify-center mt-5 px-6">
      <span
        v-for="role in profile.roles"
        :key="role"
        class="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border shadow-sm"
        :class="role === 'CIUDADANO' ? 'bg-olive/5 border-olive/20 text-olive' : 'bg-amber-50 border-amber-200 text-amber-700'"
      >
        {{ role === 'CIUDADANO' ? 'Ciudadano' : role }}
      </span>
    </div>
  </div>
</template>
