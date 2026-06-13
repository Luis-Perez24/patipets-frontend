<script setup>
const features = [
  {
    icon: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-8 h-8 text-olive">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.3-4.3"/>
      </svg>
    `,
    title: 'Búsqueda de mascotas',
    description:
      'Encuentra animales disponibles para adopción con filtros por especie, raza, edad, tamaño y región del refugio.',
  },
  {
    icon: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-8 h-8 text-olive">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    `,
    title: 'Voluntariado',
    description:
      'Inscríbete en convocatorias y apoya con paseos, limpieza, transporte o atención a los animales.',
  },
  {
    icon: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-8 h-8 text-olive">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
      </svg>
    `,
    title: 'Colaboración con refugios',
    description:
      'Apadrina simbólicamente a un animal o contribuye con insumos para ayudar a los refugios.',
  },
]
</script>

<template>
  <section class="py-16 md:py-24 bg-cream">
    <div class="max-w-7xl mx-auto px-4 md:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12 md:mb-16">
        <h2 class="text-3xl md:text-4xl font-extrabold text-olive">
          ¿Cómo funciona PatiPets?
        </h2>
        <p class="mt-4 text-lg text-dark">
          Conectamos refugios con personas como tú para crear una red de apoyo animal.
        </p>
      </div>

      <div class="grid md:grid-cols-3 gap-8">
        <div
          v-for="(feature, index) in features"
          :key="index"
          class="bg-white rounded-2xl p-8 shadow-sm border border-[#c4c8bd]/10 text-center transition-shadow duration-200 hover:shadow-md"
        >
          <div class="w-14 h-14 bg-olive/10 rounded-xl flex items-center justify-center mx-auto" v-html="feature.icon" />
          <h3 class="mt-6 text-xl font-bold text-olive">{{ feature.title }}</h3>
          <p class="mt-3 text-dark leading-relaxed">{{ feature.description }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
