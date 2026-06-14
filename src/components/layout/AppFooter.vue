<script setup>
const links = [
  { to: '/privacidad', label: 'Política de privacidad' },
  { to: '/terminos', label: 'Términos' },
  { to: '/contacto', label: 'Contacto' },
]
</script>

<template>
  <footer class="bg-card-bg border-t border-border-subtle/20 font-jakarta">
    <div class="max-w-7xl mx-auto px-4 md:px-8 py-12 flex flex-col items-center gap-6">
      <router-link to="/" class="text-olive text-lg font-bold">
        PatiPets
      </router-link>

      <nav class="flex flex-wrap justify-center gap-6">
        <router-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="text-dark text-xs tracking-widest uppercase font-semibold transition-colors duration-200 hover:text-olive"
        >
          {{ link.label }}
        </router-link>
      </nav>

      <div class="pt-4 border-t border-border-subtle/20 w-full text-center">
        <p class="text-dark text-xs tracking-widest uppercase font-semibold">
          &copy; 2026 PatiPets
        </p>
      </div>
    </div>
  </footer>
</template>
