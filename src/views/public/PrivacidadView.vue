<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  window.scrollTo(0, 0)
})

const sections = [
  { id: 'recoleccion', title: 'Recolección de Información' },
  { id: 'uso', title: 'Uso de la Información' },
  { id: 'proteccion', title: 'Protección de Datos' },
  { id: 'cookies', title: 'Uso de Cookies' },
  { id: 'derechos', title: 'Tus Derechos' },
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
        <h1 class="text-4xl md:text-5xl font-extrabold text-heading tracking-tight mb-4">Políticas de Privacidad</h1>
        <p class="text-lg text-dark/60 font-medium max-w-2xl mx-auto">
          En PatiPets valoramos tu privacidad. Conoce cómo protegemos y manejamos tu información personal.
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
            El propósito de esta Política de Privacidad es informarte sobre los datos que recopilamos, por qué los recopilamos y cómo puedes actualizar, gestionar, exportar y eliminar tu información.
          </p>

          <section id="recoleccion" class="mb-12 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">1</span>
              Recolección de Información
            </h2>
            <p class="text-dark/70 mb-4">
              Recopilamos información para brindar mejores servicios a todos nuestros usuarios. La información que recopilamos incluye:
            </p>
            <ul class="list-disc pl-5 text-dark/70 space-y-2 mb-4">
              <li><strong>Información que tú nos proporcionas:</strong> Nombre, dirección de correo electrónico, número de teléfono al registrarte o adoptar.</li>
              <li><strong>Información que obtenemos de tu uso:</strong> Detalles sobre cómo utilizas nuestros servicios, como tus búsquedas de animales y refugios.</li>
            </ul>
          </section>

          <section id="uso" class="mb-12 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">2</span>
              Uso de la Información
            </h2>
            <p class="text-dark/70 mb-4">
              Utilizamos la información que recopilamos de todos nuestros servicios para:
            </p>
            <ul class="list-disc pl-5 text-dark/70 space-y-2 mb-4">
              <li>Facilitar el proceso de adopción conectándote con refugios.</li>
              <li>Mantener, proteger y mejorar nuestros servicios.</li>
              <li>Desarrollar nuevos servicios para el bienestar animal.</li>
              <li>Comunicarnos contigo (ej. notificaciones de tu solicitud de adopción).</li>
            </ul>
          </section>

          <section id="proteccion" class="mb-12 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">3</span>
              Protección de Datos
            </h2>
            <p class="text-dark/70 mb-4">
              Trabajamos arduamente para proteger a PatiPets y a nuestros usuarios contra el acceso no autorizado, la alteración, divulgación o destrucción de la información que poseemos. En particular:
            </p>
            <ul class="list-disc pl-5 text-dark/70 space-y-2 mb-4">
              <li>Ciframos nuestros servicios usando SSL.</li>
              <li>Revisamos nuestras prácticas de recopilación, almacenamiento y procesamiento de información.</li>
              <li>Restringimos el acceso a la información personal a los empleados y contratistas de PatiPets.</li>
            </ul>
          </section>

          <section id="cookies" class="mb-12 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">4</span>
              Uso de Cookies
            </h2>
            <p class="text-dark/70 mb-4">
              PatiPets utiliza cookies y tecnologías similares para mejorar y personalizar tu experiencia. Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo para recordar tus preferencias y ofrecerte un inicio de sesión seguro.
            </p>
          </section>

          <section id="derechos" class="mb-8 scroll-mt-28">
            <h2 class="text-2xl font-bold text-heading mb-4 flex items-center gap-3">
              <span class="w-8 h-8 rounded-full bg-olive/10 text-olive flex items-center justify-center text-sm">5</span>
              Tus Derechos
            </h2>
            <p class="text-dark/70 mb-4">
              Tienes derecho a acceder, rectificar o eliminar tu información personal en cualquier momento. Si deseas ejercer estos derechos, por favor contáctanos a través de nuestra sección de soporte.
            </p>
            <div class="bg-amber-50 rounded-2xl p-6 border border-amber-100 mt-6 flex items-start gap-4">
              <svg class="w-6 h-6 text-amber-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <div>
                <h4 class="text-amber-800 font-bold mb-1">¿Dudas sobre tus datos?</h4>
                <p class="text-amber-700/80 text-sm font-medium">Si tienes preguntas sobre nuestra política, puedes escribirnos directamente a <a href="mailto:privacidad@patipets.com" class="underline hover:text-amber-900">privacidad@patipets.com</a>.</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  </div>
</template>
