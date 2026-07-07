<script setup>
import { ref } from 'vue'
import { Cropper } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'

defineProps({
  show: { type: Boolean, default: false },
  imageSrc: { type: String, default: '' },
})

const emit = defineEmits(['confirm', 'cancel'])

const cropperRef = ref(null)
const processing = ref(false)

function handleConfirm() {
  const result = cropperRef.value?.getResult()
  if (!result?.canvas) {
    emit('cancel')
    return
  }
  processing.value = true
  result.canvas.toBlob((blob) => {
    processing.value = false
    if (blob) {
      emit('confirm', blob)
    } else {
      emit('cancel')
    }
  }, 'image/jpeg', 0.92)
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cropper-modal-title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div class="bg-white rounded-xl w-full max-w-lg shadow-xl p-6 flex flex-col gap-4">
        <h3 id="cropper-modal-title" class="text-lg font-bold text-heading">Ajustar foto</h3>
        <p class="text-sm text-dark/60 -mt-2">Mueve y ajusta el recuadro para elegir cómo se verá la foto.</p>

        <div class="rounded-lg overflow-hidden bg-muted h-80">
          <Cropper
            v-if="imageSrc"
            ref="cropperRef"
            class="w-full h-full"
            :src="imageSrc"
            :stencil-props="{ aspectRatio: 4 / 3 }"
          />
        </div>

        <div class="flex gap-3 justify-end pt-2">
          <button
            type="button"
            class="px-4 py-2 rounded-md text-sm font-medium text-dark bg-muted hover:bg-muted-hover disabled:opacity-50"
            :disabled="processing"
            @click="emit('cancel')"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-md text-sm font-medium text-white bg-olive hover:opacity-90 disabled:opacity-60"
            :disabled="processing"
            @click="handleConfirm"
          >
            {{ processing ? 'Procesando...' : 'Confirmar recorte' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
