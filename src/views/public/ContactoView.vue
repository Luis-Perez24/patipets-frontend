<script setup>
import { ref, onMounted } from 'vue'

onMounted(() => {
  window.scrollTo(0, 0)
})

const form = ref({
  name: '',
  email: '',
  subject: '',
  message: ''
})

const isSubmitting = ref(false)
const showSuccess = ref(false)

function submitForm() {
  isSubmitting.value = true
  
  // Simulate API call
  setTimeout(() => {
    isSubmitting.value = false
    showSuccess.value = true
    
    // Reset form
    form.value = {
      name: '',
      email: '',
      subject: '',
      message: ''
    }
    
    // Hide success message after 5 seconds
    setTimeout(() => {
      showSuccess.value = false
    }, 5000)
  }, 1500)
}
</script>

<template>
  <div class="min-h-screen bg-cream/30 font-jakarta pt-24 pb-20">
    <!-- Header -->
    <div class="bg-gradient-to-b from-olive/10 to-transparent pt-12 pb-20 px-6">
      <div class="max-w-4xl mx-auto text-center">
        <div class="w-16 h-16 rounded-2xl bg-olive/10 text-olive flex items-center justify-center mx-auto mb-6 shadow-sm border border-olive/20">
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>
        </div>
        <h1 class="text-4xl md:text-5xl font-extrabold text-heading tracking-tight mb-4">¿En qué te podemos ayudar?</h1>
        <p class="text-lg text-dark/60 font-medium max-w-2xl mx-auto">
          Si tienes dudas sobre el proceso de adopción, quieres registrar tu refugio o simplemente quieres decir hola, estamos aquí para ti.
        </p>
      </div>
    </div>

    <!-- Content -->
    <div class="max-w-6xl mx-auto px-6 lg:px-10 -mt-12">
      <div class="bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-xl shadow-black/5 flex flex-col lg:flex-row gap-12 lg:gap-20">
        
        <!-- Contact Info Side -->
        <div class="lg:w-1/3 flex flex-col gap-8">
          <div>
            <h2 class="text-2xl font-extrabold text-heading tracking-tight mb-6">Ponte en contacto</h2>
            <p class="text-dark/60 font-medium leading-relaxed">
              Llena el formulario y nuestro equipo te responderá en un plazo máximo de 24 horas hábiles.
            </p>
          </div>

          <div class="flex flex-col gap-6">
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-full bg-olive/10 text-olive flex items-center justify-center shrink-0 mt-1">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
              </div>
              <div>
                <p class="text-sm font-bold text-heading">Email</p>
                <a href="mailto:hola@patipets.com" class="text-olive hover:underline font-medium">hola@patipets.com</a>
              </div>
            </div>

            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-full bg-olive/10 text-olive flex items-center justify-center shrink-0 mt-1">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.54-4.24-7.136-7.136l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
              </div>
              <div>
                <p class="text-sm font-bold text-heading">Teléfono (WhatsApp)</p>
                <p class="text-dark/70 font-medium">+56 9 1234 5678</p>
              </div>
            </div>

            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-full bg-olive/10 text-olive flex items-center justify-center shrink-0 mt-1">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
              </div>
              <div>
                <p class="text-sm font-bold text-heading">Ubicación</p>
                <p class="text-dark/70 font-medium">Santiago, Chile</p>
                <p class="text-dark/50 text-xs mt-1">Plataforma 100% digital</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Divider for mobile -->
        <div class="h-px w-full bg-black/5 lg:hidden"></div>

        <!-- Form Side -->
        <div class="lg:w-2/3">
          <!-- Success Message -->
          <div v-if="showSuccess" class="bg-emerald-50 rounded-2xl p-6 flex flex-col items-center text-center justify-center h-full animate-in fade-in zoom-in duration-300">
            <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-500 flex items-center justify-center mb-4">
              <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
            </div>
            <h3 class="text-xl font-bold text-emerald-800 mb-2">¡Mensaje enviado!</h3>
            <p class="text-emerald-700/80 font-medium max-w-md">
              Hemos recibido tu mensaje correctamente. Nuestro equipo lo revisará y te contactará a <strong>{{ form.email }}</strong> muy pronto.
            </p>
            <button @click="showSuccess = false" class="mt-6 px-6 py-2.5 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-colors shadow-sm">
              Enviar otro mensaje
            </button>
          </div>

          <form v-else @submit.prevent="submitForm" class="flex flex-col gap-5">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <!-- Name Input -->
              <div class="flex flex-col gap-1.5">
                <label for="name" class="text-sm font-bold text-heading ml-1">Tu nombre</label>
                <input 
                  id="name" 
                  v-model="form.name"
                  type="text" 
                  required
                  class="w-full px-4 py-3 rounded-xl bg-cream/30 border border-black/5 text-dark font-medium focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all placeholder:text-dark/30"
                  placeholder="Ej: Juan Pérez"
                >
              </div>

              <!-- Email Input -->
              <div class="flex flex-col gap-1.5">
                <label for="email" class="text-sm font-bold text-heading ml-1">Correo electrónico</label>
                <input 
                  id="email" 
                  v-model="form.email"
                  type="email" 
                  required
                  class="w-full px-4 py-3 rounded-xl bg-cream/30 border border-black/5 text-dark font-medium focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all placeholder:text-dark/30"
                  placeholder="ejemplo@correo.com"
                >
              </div>
            </div>

            <!-- Subject Input -->
            <div class="flex flex-col gap-1.5">
              <label for="subject" class="text-sm font-bold text-heading ml-1">Asunto</label>
              <input 
                id="subject" 
                v-model="form.subject"
                type="text" 
                required
                class="w-full px-4 py-3 rounded-xl bg-cream/30 border border-black/5 text-dark font-medium focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all placeholder:text-dark/30"
                placeholder="¿De qué trata tu mensaje?"
              >
            </div>

            <!-- Message Textarea -->
            <div class="flex flex-col gap-1.5">
              <label for="message" class="text-sm font-bold text-heading ml-1">Mensaje</label>
              <textarea 
                id="message" 
                v-model="form.message"
                rows="5"
                required
                class="w-full px-4 py-3 rounded-xl bg-cream/30 border border-black/5 text-dark font-medium focus:outline-none focus:ring-2 focus:ring-olive/30 focus:border-olive/30 transition-all placeholder:text-dark/30 resize-none"
                placeholder="Escribe todos los detalles aquí..."
              ></textarea>
            </div>

            <!-- Submit Button -->
            <div class="mt-2 flex justify-end">
              <button 
                type="submit" 
                :disabled="isSubmitting"
                class="w-full md:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-olive text-white rounded-xl font-bold hover:bg-olive/90 hover:shadow-lg hover:shadow-olive/20 hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:pointer-events-none disabled:transform-none"
              >
                <template v-if="isSubmitting">
                  <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Enviando...
                </template>
                <template v-else>
                  <span>Enviar mensaje</span>
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" /></svg>
                </template>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
