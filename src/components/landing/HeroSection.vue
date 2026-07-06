<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <section class="py-16 md:py-24 lg:py-32 bg-cream">
    <div class="max-w-7xl mx-auto px-4 md:px-8">
      <div class="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
        <div class="flex-1 text-center md:text-left">
          <h1
            class="text-4xl md:text-5xl lg:text-6xl font-extrabold text-olive leading-tight"
          >
            Conectamos refugios con personas que quieren ayudar
          </h1>
          <p class="mt-6 text-lg text-dark leading-relaxed max-w-lg mx-auto md:mx-0">
            PatiPets digitaliza la gestión de refugios animales y facilita la
            adopción, el voluntariado y el apadrinamiento de forma simple y
            transparente.
          </p>
          <div class="mt-8 flex flex-wrap justify-center md:justify-start gap-4">
            <router-link
              to="/catalogo"
              class="bg-olive text-white font-semibold px-8 py-3 rounded-xl shadow-lg transition-opacity duration-200 hover:opacity-90"
            >
              Explorar animales
            </router-link>
            <router-link
              v-if="!auth.isAuthenticated"
              to="/registro"
              class="border-2 border-olive text-olive font-semibold px-8 py-3 rounded-xl transition-colors duration-200 hover:bg-olive hover:text-white"
            >
              Crear cuenta
            </router-link>
            <router-link
              v-else
              to="/perfil"
              class="border-2 border-olive text-olive font-semibold px-8 py-3 rounded-xl transition-colors duration-200 hover:bg-olive hover:text-white"
            >
              Mi Perfil
            </router-link>
          </div>
        </div>

        <div class="flex-1 w-full max-w-lg">
          <div class="bg-olive/10 rounded-3xl h-72 md:h-96 flex items-center justify-center overflow-hidden shadow-2xl relative">
            <div class="absolute inset-0 bg-gradient-to-t from-olive/30 to-transparent z-10 pointer-events-none"></div>
            <img src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" alt="Mascota feliz" class="w-full h-full object-cover z-0 hover:scale-105 transition-transform duration-700" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
