<template>
  <main class="min-h-screen bg-cream font-jakarta flex items-center justify-center p-4">
    <div class="bg-white rounded-xl border border-[#e5e2df] shadow-[0_8px_30px_#1c1b1a0a] max-w-lg w-full p-8 md:p-12 text-center">
      <div class="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
        <svg class="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-[#1c1b1a]">Solicitud enviada</h1>
      <p class="text-dark/70 mt-3 leading-relaxed">
        Hemos recibido tu solicitud de registro de refugio. Un administrador revisará la información
        y te notificaremos cuando sea aprobada.
      </p>

      <div class="flex flex-col gap-3 mt-8">
        <router-link
          to="/perfil"
          class="w-full bg-olive text-white font-medium text-sm rounded-md py-3 hover:opacity-90 transition-opacity"
        >
          Volver a mi perfil
        </router-link>
        <router-link
          to="/"
          class="w-full border border-[#e5e2df] text-dark font-medium text-sm rounded-md py-3 hover:bg-[#e5e2df] transition-colors"
        >
          Ir al inicio
        </router-link>
      </div>
    </div>
  </main>
</template>
