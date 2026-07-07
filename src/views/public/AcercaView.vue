<template>
  <main class="min-h-screen bg-cream font-jakarta">
    <!-- Hero Section -->
    <section class="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24 text-center">
      <h1 class="text-4xl md:text-5xl font-extrabold text-olive tracking-tight mb-6">
        Nuestra Misión en PatiPets
      </h1>
      <p class="mt-4 text-dark text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
        Creemos en un mundo donde cada animal tenga un hogar lleno de amor. PatiPets nació con el propósito de conectar refugios, voluntarios y amantes de los animales en una sola comunidad.
      </p>
    </section>

    <!-- Qué hacemos -->
    <section class="bg-white py-16">
      <div class="max-w-7xl mx-auto px-4 md:px-8">
        <h2 class="text-3xl font-bold text-olive mb-12 text-center">Lo que hacemos</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="p-8 rounded-2xl bg-cream shadow-sm hover:shadow-md transition-shadow duration-300">
            <div class="h-12 w-12 bg-olive text-white rounded-full flex items-center justify-center mb-6 text-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <h3 class="text-xl font-bold text-dark mb-4">Adopciones</h3>
            <p class="text-gray-600 leading-relaxed">
              Facilitamos el proceso de adopción, conectando a familias responsables con animales que buscan una segunda oportunidad.
            </p>
          </div>
          <div class="p-8 rounded-2xl bg-cream shadow-sm hover:shadow-md transition-shadow duration-300">
            <div class="h-12 w-12 bg-olive text-white rounded-full flex items-center justify-center mb-6 text-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 class="text-xl font-bold text-dark mb-4">Apadrinamiento</h3>
            <p class="text-gray-600 leading-relaxed">
              Permite a los usuarios apoyar económicamente a animales en refugios que necesitan cuidados especiales o manutención.
            </p>
          </div>
          <div class="p-8 rounded-2xl bg-cream shadow-sm hover:shadow-md transition-shadow duration-300">
            <div class="h-12 w-12 bg-olive text-white rounded-full flex items-center justify-center mb-6 text-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 class="text-xl font-bold text-dark mb-4">Voluntariado</h3>
            <p class="text-gray-600 leading-relaxed">
              Conectamos a refugios con personas dispuestas a donar su tiempo y habilidades para mejorar la vida de los animales.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Historia / Valores -->
    <section class="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24">
      <div class="flex flex-col md:flex-row items-center gap-12">
        <div class="md:w-1/2">
          <div class="aspect-square rounded-3xl bg-olive/10 flex items-center justify-center overflow-hidden shadow-xl">
             <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Perro feliz en adopción" class="object-cover w-full h-full hover:scale-105 transition-transform duration-500" />
          </div>
        </div>
        <div class="md:w-1/2 space-y-6">
          <h2 class="text-3xl md:text-4xl font-bold text-olive">Nuestra Visión</h2>
          <p class="text-dark text-lg leading-relaxed">
            PatiPets busca transformar la forma en que interactuamos con los refugios de animales. Sabemos el gran esfuerzo que realizan día a día, y queremos brindarles las herramientas tecnológicas necesarias para que puedan enfocarse en lo más importante: el bienestar animal.
          </p>
          <p class="text-dark text-lg leading-relaxed">
            Juntos, podemos reducir el abandono, fomentar la adopción responsable y crear una red de apoyo sólida para aquellos que no tienen voz.
          </p>
        </div>
      </div>
    </section>

    <!-- Call to Action -->
    <section class="bg-olive py-16 text-center text-white">
      <div class="max-w-3xl mx-auto px-4 md:px-8">
        <h2 class="text-3xl font-bold mb-6">¿Listo para hacer la diferencia?</h2>
        <p class="text-lg mb-8 text-cream/90">Ya sea adoptando, apadrinando o como voluntario, tu ayuda transforma vidas.</p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <router-link to="/catalogo" class="px-8 py-3 bg-white text-olive font-bold rounded-full hover:bg-cream transition-colors shadow-md">
            Ver Animales
          </router-link>
          <router-link to="/refugios" class="px-8 py-3 bg-transparent border-2 border-white text-white font-bold rounded-full hover:bg-white/10 transition-colors">
            Conocer Refugios
          </router-link>
        </div>
      </div>
    </section>
  </main>
</template>
