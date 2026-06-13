<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <section class="max-w-7xl mx-auto px-4 md:px-8 py-20">
      <div class="flex flex-col md:flex-row items-center gap-12">
        <div class="flex-1">
          <h1 class="text-4xl md:text-5xl lg:text-6xl font-extrabold text-olive leading-tight">
            Conectamos refugios con personas que quieren ayudar
          </h1>
          <p class="mt-6 text-lg text-dark leading-relaxed max-w-lg">
            PatiPets es una plataforma que digitaliza la gestión de refugios
            animales y facilita la adopción, el voluntariado y el apadrinamiento.
          </p>
          <div class="mt-8 flex flex-wrap gap-4">
            <router-link
              to="/catalogo"
              class="inline-block bg-olive text-white font-semibold px-8 py-3 rounded-xl shadow-lg transition-opacity duration-200 hover:opacity-90"
            >
              Explorar animales
            </router-link>
            <router-link
              to="/registro"
              class="inline-block border-2 border-olive text-olive font-semibold px-8 py-3 rounded-xl transition-colors duration-200 hover:bg-olive hover:text-white"
            >
              Crear cuenta
            </router-link>
          </div>
        </div>
        <div class="flex-1">
          <div class="bg-olive/10 rounded-3xl h-80 md:h-96 flex items-center justify-center">
            <span class="text-olive/40 text-lg font-semibold">Imagen hero</span>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
