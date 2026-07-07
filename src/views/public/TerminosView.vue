<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  window.scrollTo(0, 0)
})

const sections = [
  { id: 'aceptacion', title: '1. Aceptación' },
  { id: 'uso', title: '2. Uso de la Plataforma' },
  { id: 'refugios', title: '3. Para los Refugios' },
  { id: 'adoptantes', title: '4. Para Adoptantes' },
  { id: 'limitacion', title: '5. Limitaciones' },
]

function scrollTo(id) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <div class="min-h-screen bg-cream/30 font-jakarta pt-24 pb-20">
    <!-- Header -->
    <div class="bg-gradient-to-b from-olive/10 to-transparent pt-12 pb-20 px-6">
      <div class="max-w-4xl mx-auto text-center">
        <h1 class="text-4xl md:text-5xl font-extrabold text-heading tracking-tight mb-4">Términos y Condiciones</h1>
        <p class="text-lg text-dark/60 font-medium max-w-2xl mx-auto">
          Reglas y directrices para el uso de la plataforma PatiPets. Al usar nuestros servicios, aceptas estos términos.
        </p>
        <div class="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm text-sm font-semibold text-dark/50 border border-black/5">
          <svg class="w-4 h-4 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          Última actualización: Octubre 2026
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="max-w-6xl mx-auto px-6 lg:px-10 -mt-8">
      <div class="flex flex-col lg:flex-row gap-10">
        
        <!-- Sidebar Navigation -->
        <aside class="hidden lg:block w-64 shrink-0">
          <div class="sticky top-28 bg-white rounded-3xl p-6 border border-black/5 shadow-sm">
            <h3 class="text-xs font-extrabold text-dark/40 uppercase tracking-widest mb-4">Contenido</h3>
            <nav class="flex flex-col gap-2">
              <button 
                v-for="section in sections" 
                :key="section.id"
                @click="scrollTo(section.id)"
                class="text-left text-sm font-semibold text-dark/60 hover:text-olive hover:bg-olive/5 px-3 py-2 rounded-xl transition-colors"
              >
                {{ section.title }}
              </button>
            </nav>
          </div>
        </aside>

        <!-- Document Body -->
        <main class="flex-1 bg-white rounded-3xl p-8 md:p-12 border border-black/5 shadow-sm prose prose-olive max-w-none">
          <p class="text-lg text-dark/70 font-medium mb-8 leading-relaxed">
            Por favor lee cuidadosamente los siguientes términos y condiciones ("Términos") antes de utilizar la plataforma PatiPets ("Nosotros", "la Plataforma").
          </p>

          <section id="aceptacion" class="mb-12 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">1</span>
              Aceptación de los Términos
            </h2>
            <p class="text-dark/70 mb-4">
              Al acceder o utilizar PatiPets, aceptas estar sujeto a estos Términos. Si no estás de acuerdo con alguna parte de los términos, no podrás acceder a la plataforma. Estos términos aplican a todos los visitantes, usuarios (adoptantes), refugios y demás personas que accedan a nuestro servicio.
            </p>
          </section>

          <section id="uso" class="mb-12 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">2</span>
              Uso de la Plataforma
            </h2>
            <p class="text-dark/70 mb-4">
              PatiPets actúa como intermediario para facilitar la conexión entre refugios de animales y potenciales adoptantes o padrinos. No somos dueños de los animales listados en la plataforma, por lo que:
            </p>
            <ul class="list-disc pl-5 text-dark/70 space-y-2 mb-4">
              <li>No garantizamos la salud, el comportamiento ni las características de ningún animal listado.</li>
              <li>La decisión final de adopción o apadrinamiento recae exclusivamente en el refugio correspondiente.</li>
              <li>Te comprometes a proporcionar información verdadera y actualizada en todo momento.</li>
            </ul>
          </section>

          <section id="refugios" class="mb-12 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">3</span>
              Obligaciones de los Refugios
            </h2>
            <p class="text-dark/70 mb-4">
              Las organizaciones que se registren como "Refugios" aceptan que:
            </p>
            <ul class="list-disc pl-5 text-dark/70 space-y-2 mb-4">
              <li>Deben poseer los permisos legales correspondientes para operar en su región.</li>
              <li>Son responsables de mantener la información de sus animales actualizada (estado de adopción, salud, descripciones).</li>
              <li>Se comprometen a tratar los datos de los adoptantes con total confidencialidad, usándolos exclusivamente para el proceso de adopción.</li>
            </ul>
          </section>

          <section id="adoptantes" class="mb-12 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">4</span>
              Obligaciones de los Adoptantes
            </h2>
            <p class="text-dark/70 mb-4">
              Como usuario buscando adoptar, aceptas:
            </p>
            <ul class="list-disc pl-5 text-dark/70 space-y-2 mb-4">
              <li>Someterte a los procesos de evaluación y entrevistas que cada refugio considere necesarios.</li>
              <li>Comprender que enviar una solicitud de adopción a través de PatiPets NO garantiza la aprobación de la misma.</li>
              <li>PatiPets no realiza devoluciones por aportes de apadrinamiento que hayan sido transferidos exitosamente a los refugios.</li>
            </ul>
          </section>

          <section id="limitacion" class="mb-8 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">5</span>
              Limitación de Responsabilidad
            </h2>
            <p class="text-dark/70 mb-4">
              En ningún caso PatiPets, ni sus directores, empleados o afiliados serán responsables de ningún daño indirecto, incidental, especial o consecuente derivado del uso o la incapacidad de usar el servicio, o de conductas de terceros (refugios o usuarios) dentro de la plataforma.
            </p>
            <div class="bg-red-50 rounded-2xl p-6 border border-red-100 mt-6 flex items-start gap-4">
              <svg class="w-6 h-6 text-red-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              <div>
                <h4 class="text-red-800 font-bold mb-1">Modificaciones a los Términos</h4>
                <p class="text-red-700/80 text-sm font-medium">Nos reservamos el derecho de modificar estos Términos en cualquier momento. Te notificaremos de cambios significativos a través de un aviso destacado en nuestra plataforma.</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  </div>
</template>
