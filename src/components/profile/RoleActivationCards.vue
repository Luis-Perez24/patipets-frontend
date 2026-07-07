<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const props = defineProps({
  activeRoles: { type: Array, default: () => ['CIUDADANO'] },
  shelterId: { type: String, default: null },
})
const emit = defineEmits(['activate', 'request-shelter'])
const router = useRouter()

const currentRole = computed(() => props.activeRoles?.[0] || 'CIUDADANO')
const hasRefugio = computed(() => props.activeRoles?.includes('REFUGIO') || false)
const tieneRefugioPausado = computed(() => !hasRefugio.value && !!props.shelterId)

const ROLES = [
  {
    key: 'VOLUNTARIO',
    title: 'Conviértete en Voluntario',
    description: 'Ofrece tu tiempo y habilidades para ayudar a los refugios con tareas diarias, eventos y cuidado animal.',
    buttonLabel: 'Postular Ahora',
    leaveLabel: 'Dejar de ser Voluntario',
    buttonClass: 'bg-muted text-olive hover:bg-muted-hover',
    overlayClass: 'bg-olive/5',
    icon: 'hand',
  },
  {
    key: 'PADRINO',
    title: 'Conviértete en Padrino',
    description: 'Brinda apoyo para atención médica, alimentación y proyectos específicos del refugio.',
    buttonLabel: 'Explorar Apadrinamiento',
    leaveLabel: 'Dejar de ser Padrino',
    buttonClass: 'bg-muted text-brown hover:bg-muted-hover',
    overlayClass: 'bg-brown/5',
    icon: 'heart',
  },
]

const ROLE_LABELS = { VOLUNTARIO: 'Voluntario', PADRINO: 'Padrino', REFUGIO: 'Refugio' }

const pendingRole = ref(null)
const panelError = ref('')
const showLeaveShelterConfirm = ref(false)

function handleClick(roleKey) {
  if (currentRole.value === roleKey) {
    emit('activate', 'CIUDADANO')
    return
  }
  if (currentRole.value === 'CIUDADANO') {
    emit('activate', roleKey)
    return
  }
  pendingRole.value = roleKey
}

function confirmSwitch() {
  emit('activate', pendingRole.value)
  pendingRole.value = null
}

function cancelSwitch() {
  pendingRole.value = null
}

function openLeaveShelterConfirm() {
  showLeaveShelterConfirm.value = true
}

function confirmLeaveShelter() {
  showLeaveShelterConfirm.value = false
  emit('activate', 'CIUDADANO')
}

function cancelLeaveShelter() {
  showLeaveShelterConfirm.value = false
}

function reactivarRefugio() {
  emit('activate', 'REFUGIO')
}

function goToPanel() {
  panelError.value = ''
  if (props.shelterId) {
    router.push(`/panel-refugio/${props.shelterId}`)
  } else if (hasRefugio.value) {
    panelError.value = 'No se pudo cargar la información del refugio. Recarga la página.'
  } else {
    emit('request-shelter')
  }
}
</script>

<template>
  <div>
    <h3 class="text-lg font-bold text-heading mb-6">Aumenta tu Impacto</h3>
    <div class="grid grid-cols-2 gap-6">
      <template v-for="role in ROLES" :key="role.key">
        <div
          v-if="!role.fullWidth"
          class="relative bg-white rounded-2xl border border-black/5 p-6 overflow-hidden flex flex-col gap-2 hover:-translate-y-1 hover:shadow-md transition-all duration-300"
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
            <svg v-else-if="role.icon === 'heart'" class="w-6 h-6 text-brown" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
            <h4 class="text-base font-bold text-heading">{{ role.title }}</h4>
            <p class="text-sm text-dark leading-relaxed flex-1">{{ role.description }}</p>
            <button
              @click="handleClick(role.key)"
              :class="currentRole === role.key ? 'bg-dark/5 text-dark hover:bg-dark/10' : role.buttonClass"
              class="w-full rounded-xl py-2.5 mt-2 text-sm font-bold transition-all duration-300 active:scale-95 shadow-sm hover:shadow"
            >
              {{ currentRole === role.key ? role.leaveLabel : role.buttonLabel }}
            </button>
          </div>
        </div>
      </template>

      <!-- Refugio card - full width -->
      <div class="col-span-2 bg-white rounded-2xl border border-black/5 p-6 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
        <div class="flex items-center gap-6">
          <div class="w-16 h-16 rounded-full bg-[#ebe7e4] flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
            </svg>
          </div>
          <div class="flex-1 flex flex-col gap-2">
            <h4 class="text-base font-bold text-heading">
              {{ hasRefugio ? 'Administra tu Refugio' : tieneRefugioPausado ? 'Tu Refugio está guardado' : 'Registrar un Refugio' }}
            </h4>
            <p class="text-sm text-dark">
              {{ hasRefugio
                ? 'Tienes un refugio aprobado. Accede al panel para gestionar animales, postulaciones y más.'
                : tieneRefugioPausado
                  ? 'Dejaste de administrar tu refugio, pero su información sigue guardada. Puedes retomarlo cuando quieras.'
                  : '¿Eres administrador de un refugio? Solicita una cuenta oficial para gestionar tu santuario en PatiPets.' }}
            </p>
            <p v-if="panelError" class="text-xs text-red-600">{{ panelError }}</p>
          </div>
          <div class="flex flex-col items-end gap-2 shrink-0">
            <button
              v-if="hasRefugio"
              @click="goToPanel"
              class="bg-olive text-white rounded-xl px-6 py-3 text-sm font-bold shadow-sm hover:shadow-md active:scale-95 transition-all duration-300"
            >
              Ir al Panel
            </button>
            <button
              v-else-if="tieneRefugioPausado"
              @click="reactivarRefugio"
              class="bg-olive text-white rounded-xl px-6 py-3 text-sm font-bold shadow-sm hover:shadow-md active:scale-95 transition-all duration-300"
            >
              Volver a mi Refugio
            </button>
            <button
              v-else
              @click="emit('request-shelter')"
              class="bg-olive text-white rounded-xl px-6 py-3 text-sm font-bold shadow-sm hover:shadow-md active:scale-95 transition-all duration-300"
            >
              Iniciar Solicitud
            </button>
            <button
              v-if="hasRefugio"
              type="button"
              @click="openLeaveShelterConfirm"
              class="text-xs font-medium text-dark/50 hover:text-red-600 transition-colors"
            >
              Dejar de administrar
            </button>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="pendingRole"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      @click.self="cancelSwitch"
    >
      <div class="bg-white rounded-xl p-6 max-w-sm w-full flex flex-col gap-4">
        <h4 class="text-base font-bold text-heading">Cambiar de rol</h4>
        <p class="text-sm text-dark">
          Actualmente eres <strong>{{ ROLE_LABELS[currentRole] }}</strong>. Si continúas, dejarás de serlo y
          pasarás a ser <strong>{{ ROLE_LABELS[pendingRole] }}</strong>.
        </p>
        <div class="flex gap-3 justify-end">
          <button
            class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover transition-colors"
            @click="cancelSwitch"
          >
            Cancelar
          </button>
          <button
            class="px-4 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 transition-opacity"
            @click="confirmSwitch"
          >
            Confirmar cambio
          </button>
        </div>
      </div>
    </div>

    <ConfirmModal
      :show="showLeaveShelterConfirm"
      title="Dejar de administrar tu refugio"
      message="Tu refugio y toda su información (animales, historial, postulaciones) quedarán guardados tal como están. Podrás retomar su administración cuando quieras desde tu perfil."
      confirm-text="Sí, dejar de administrar"
      cancel-text="Cancelar"
      @confirm="confirmLeaveShelter"
      @cancel="cancelLeaveShelter"
    />
  </div>
</template>
