<script setup>
</script>

<template>
  <main class="min-h-screen bg-cream font-jakarta flex items-center justify-center p-4">
    <div class="text-center max-w-md">
      <h1 class="text-8xl font-extrabold text-olive/30">404</h1>
      <h2 class="text-2xl font-bold text-[#1c1b1a] mt-4">Página no encontrada</h2>
      <p class="text-dark/60 mt-2 leading-relaxed">
        La página que buscas no existe o fue movida.
      </p>
      <router-link
        to="/"
        class="inline-block mt-6 bg-olive text-white font-medium text-sm rounded-md px-6 py-3 hover:opacity-90 transition-opacity"
      >
        Volver al inicio
      </router-link>
    </div>
  </main>
</template>
