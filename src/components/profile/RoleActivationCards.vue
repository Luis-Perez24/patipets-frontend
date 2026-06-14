<script setup>
defineProps({
  activeRoles: { type: Array, default: () => ['ciudadano'] },
})
const emit = defineEmits(['activate', 'request-shelter'])

const ROLES = [
  {
    key: 'voluntario',
    title: 'Conviértete en Voluntario',
    description: 'Ofrece tu tiempo y habilidades para ayudar a los refugios con tareas diarias, eventos y cuidado animal.',
    buttonLabel: 'Postular Ahora',
    buttonClass: 'bg-[#e5e2df] text-olive hover:bg-[#d6d2ce]',
    overlayClass: 'bg-olive/5',
    icon: 'hand',
  },
  {
    key: 'padrino',
    title: 'Conviértete en Padrino',
    description: 'Brinda apoyo para atención médica, alimentación y proyectos específicos del refugio.',
    buttonLabel: 'Explorar Apadrinamiento',
    buttonClass: 'bg-[#e5e2df] text-[#8e4e14] hover:bg-[#d6d2ce]',
    overlayClass: 'bg-[#8e4e14]/5',
    icon: 'heart',
  },
  {
    key: 'refugio',
    title: 'Registrar un Refugio',
    description: '¿Eres administrador de un refugio? Solicita una cuenta oficial para gestionar tu santuario en PatiPets.',
    buttonLabel: 'Iniciar Solicitud',
    buttonClass: 'bg-olive text-white hover:opacity-90',
    overlayClass: '',
    icon: 'building',
    fullWidth: true,
  },
]
</script>

<template>
  <div>
    <h3 class="text-lg font-bold text-[#1c1b1a] mb-6">Aumenta tu Impacto</h3>
    <div class="grid grid-cols-2 gap-6">
      <template v-for="role in ROLES" :key="role.key">
        <div
          v-if="!role.fullWidth"
          class="relative bg-white rounded-xl p-6 overflow-hidden flex flex-col gap-2"
        >
          <div
            :class="role.overlayClass"
            class="absolute -top-4 -right-4 w-24 h-24 rounded-full"
          />
          <div class="relative z-10 flex flex-col gap-2 flex-1">
            <svg v-if="role.icon === 'hand'" class="w-6 h-6 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.05 4.575a1.575 1.575 0 10-3.15 0v3m3.15-3l-2.14 1.444a.63.63 0 00.213 1.105l1.857.647M10.05 4.575L14.7 7.808M11.145 6.95l2.545 1.857 2.35-.016a1.575 1.575 0 00-.593-3.075 1.575 1.575 0 00-1.54 1.587v2.383" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M17.25 9.75l-.758 5.35a2 2 0 01-1.97 1.65H5.496a2 2 0 01-1.96-1.63L3.75 10.5l1.5-2.25h12l1.5 2.25v2.25l-1.5 2.25H12" />
            </svg>
            <svg v-else-if="role.icon === 'heart'" class="w-6 h-6 text-[#8e4e14]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
            <h4 class="text-base font-bold text-[#1c1b1a]">{{ role.title }}</h4>
            <p class="text-sm text-dark leading-relaxed flex-1">{{ role.description }}</p>
            <button
              @click="emit('activate', role.key)"
              :class="role.buttonClass"
              class="w-full rounded-md py-2 text-sm font-medium transition-colors"
            >
              {{ role.buttonLabel }}
            </button>
          </div>
        </div>
      </template>

      <!-- Refugio card - full width -->
      <div class="col-span-2 bg-white rounded-xl p-6">
        <div class="flex items-center gap-6">
          <div class="w-16 h-16 rounded-full bg-[#ebe7e4] flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
            </svg>
          </div>
          <div class="flex-1 flex flex-col gap-2">
            <h4 class="text-base font-bold text-[#1c1b1a]">Registrar un Refugio</h4>
            <p class="text-sm text-dark">¿Eres administrador de un refugio? Solicita una cuenta oficial para gestionar tu santuario en PatiPets.</p>
          </div>
          <button
            @click="emit('request-shelter')"
            class="bg-olive text-white rounded-md px-6 py-3 text-sm font-medium shadow-sm hover:opacity-90 transition-opacity shrink-0"
          >
            Iniciar Solicitud
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
