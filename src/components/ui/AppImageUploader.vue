<script setup>
import { ref } from 'vue'
import AppSpinner from '@/components/ui/AppSpinner.vue'
import ImageCropperModal from '@/components/ui/ImageCropperModal.vue'

const emit = defineEmits(['uploaded', 'removed'])
defineProps({
  images: { type: Array, default: () => [] },
})

const uploading = ref(false)
const error = ref('')
const inputRef = ref(null)

const showCropper = ref(false)
const cropperImageSrc = ref('')
const pendingFile = ref(null)

function onFileSelected(e) {
  const file = e.target.files?.[0]
  if (!file) return
  error.value = ''
  pendingFile.value = file
  cropperImageSrc.value = URL.createObjectURL(file)
  showCropper.value = true
  e.target.value = ''
}

function closeCropper() {
  showCropper.value = false
  if (cropperImageSrc.value) {
    URL.revokeObjectURL(cropperImageSrc.value)
  }
  cropperImageSrc.value = ''
  pendingFile.value = null
}

function onCropConfirmed(blob) {
  const original = pendingFile.value
  if (original) {
    const cropped = new File([blob], original.name, { type: original.type || blob.type })
    emit('uploaded', cropped)
  }
  closeCropper()
}

function removePhoto(url) {
  emit('removed', url)
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <input
      ref="inputRef"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
      class="hidden"
      @change="onFileSelected"
    />

    <div
      class="border-2 border-dashed border-muted rounded-xl p-6 text-center cursor-pointer hover:border-olive/50 transition-colors"
      @click="inputRef?.click()"
    >
      <svg class="w-8 h-8 mx-auto text-dark/40 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
      </svg>
      <p class="text-sm text-dark/60">Arrastra una foto aquí o haz clic para seleccionar</p>
      <p class="text-xs text-dark/40 mt-1">JPG, PNG, WebP o GIF · Máx 5 MB</p>
    </div>

    <p v-if="error" class="text-red-600 text-xs">{{ error }}</p>

    <div v-if="images.length" class="flex flex-wrap gap-2">
      <div
        v-for="(url, idx) in images"
        :key="idx"
        class="relative w-20 h-20 rounded-lg overflow-hidden border border-muted group"
      >
        <img :src="url" alt="" class="w-full h-full object-cover" />
        <button
          type="button"
          class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          @click="removePhoto(url)"
        >
          <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <div v-if="uploading" class="flex items-center gap-2 text-sm text-dark/60">
      <AppSpinner size="sm" />
      Subiendo imagen...
    </div>

    <ImageCropperModal
      :show="showCropper"
      :image-src="cropperImageSrc"
      @confirm="onCropConfirmed"
      @cancel="closeCropper"
    />
  </div>
</template>
