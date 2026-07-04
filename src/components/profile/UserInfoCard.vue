<script setup>
defineProps({
  profile: { type: Object, required: true },
})
</script>

<template>
  <div class="bg-card-bg rounded-xl p-6 flex flex-col items-center gap-4">
    <div class="w-[130px] h-[152px] flex items-center justify-center">
      <div class="w-24 h-24 rounded-full bg-olive/20 flex items-center justify-center">
        <span v-if="!profile.avatar" class="text-3xl font-bold text-olive">{{ profile.initials }}</span>
        <img v-else :src="profile.avatar" :alt="profile.name" class="w-full h-full rounded-full object-cover" />
      </div>
    </div>

    <h2 class="text-xl font-bold text-heading text-center">{{ profile.name }}</h2>

    <div v-if="profile.region || profile.location" class="flex items-center gap-1.5">
      <svg class="w-3 h-3 text-dark/50 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <span class="text-sm text-dark text-center">{{ profile.region ? `${profile.direccion}, ${profile.comuna}, ${profile.region}` : profile.location }}</span>
    </div>

    <div class="w-full bg-cream rounded-lg p-4 flex flex-col gap-4">
      <div class="flex items-center gap-2">
        <svg class="w-3 h-3 text-dark/60 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        <span class="text-sm text-dark">{{ profile.email }}</span>
      </div>
      <div class="flex items-center gap-2">
        <svg class="w-3 h-3 text-dark/60 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
        <span class="text-sm text-dark">{{ profile.phone }}</span>
      </div>
      <div class="flex items-center gap-2">
        <svg class="w-3 h-3 text-dark/60 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span class="text-sm text-dark">Miembro desde {{ profile.joinYear }}</span>
      </div>
    </div>

    <div class="flex flex-wrap gap-2 justify-center">
      <span
        v-for="role in profile.roles"
        :key="role"
        class="text-xs font-semibold px-3 py-1 rounded-full"
        :class="role === 'CIUDADANO' ? 'bg-olive/10 text-olive' : 'bg-amber-50 text-amber-700'"
      >
        {{ role === 'CIUDADANO' ? ' Ciudadano' : role.charAt(0).toUpperCase() + role.slice(1) }}
      </span>
    </div>
  </div>
</template>
