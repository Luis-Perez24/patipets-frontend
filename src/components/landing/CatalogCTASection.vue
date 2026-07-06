<script setup></script>

<template>
  <section class="py-16 md:py-24 bg-white">
    <div class="max-w-7xl mx-auto px-4 md:px-8">
      <div class="flex flex-col md:flex-row items-center gap-8 md:gap-16">
        <div class="flex-1">
          <div class="bg-olive/10 rounded-3xl h-64 md:h-80 flex items-center justify-center overflow-hidden shadow-xl relative">
            <div class="absolute inset-0 bg-olive/10 z-10 hover:bg-transparent transition-colors duration-300 pointer-events-none"></div>
            <img src="https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" alt="Perro en adopción" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
          </div>
        </div>
        <div class="flex-1">
          <h2 class="text-3xl md:text-4xl font-extrabold text-olive leading-tight">
            Explora el catálogo de animales
          </h2>
          <p class="mt-4 text-lg text-dark leading-relaxed">
            Navega por fichas completas con fotos, historia, estado de salud y mucho más.
            Encuentra a tu próximo compañero y postula directamente desde la plataforma.
          </p>
          <router-link
            to="/catalogo"
            class="mt-6 inline-block bg-olive text-white font-semibold px-8 py-3 rounded-xl shadow-lg transition-opacity duration-200 hover:opacity-90"
          >
            Ver catálogo
          </router-link>
        </div>
      </div>
    </div>
  </section>
</template>
