<script setup>
defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: 'Confirmar' },
  message: { type: String, default: '¿Estás seguro?' },
  confirmText: { type: String, default: 'Confirmar' },
  cancelText: { type: String, default: 'Cancelar' },
  danger: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="emit('cancel')"
    >
      <div class="bg-white rounded-xl w-full max-w-md shadow-xl p-6 flex flex-col gap-4">
        <h3 id="confirm-modal-title" class="text-lg font-bold text-heading">{{ title }}</h3>
        <p class="text-sm text-dark/70">{{ message }}</p>
        <slot />
        <p v-if="error" class="text-xs text-red-600">{{ error }}</p>
        <div class="flex gap-3 justify-end pt-2">
          <button
            class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover disabled:opacity-50"
            :disabled="loading"
            @click="emit('cancel')"
          >
            {{ cancelText }}
          </button>
          <button
            :class="danger ? 'bg-red-600 hover:bg-red-700' : 'bg-olive hover:opacity-90'"
            class="px-4 py-2 rounded-md text-sm font-medium text-white disabled:opacity-60 flex items-center gap-2"
            :disabled="loading"
            @click="emit('confirm')"
          >
            {{ loading ? 'Procesando...' : confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
