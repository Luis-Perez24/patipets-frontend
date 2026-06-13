<script setup>
import { ref } from 'vue'

const isMenuOpen = ref(false)

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function closeMenu() {
  isMenuOpen.value = false
}
</script>

<template>
  <nav class="bg-cream h-20 flex items-center px-4 md:px-8 sticky top-0 z-50">
    <div class="max-w-7xl w-full mx-auto flex items-center justify-between">
      <router-link
        to="/"
        class="font-jakarta text-olive text-2xl font-bold tracking-tight"
        @click="closeMenu"
      >
        PatiPets
      </router-link>

      <div class="hidden md:flex items-center gap-6">
        <router-link
          v-for="link in [
            { to: '/catalogo', label: 'Catálogo' },
            { to: '/refugios', label: 'Refugios' },
            { to: '/acerca', label: 'Acerca de' },
          ]"
          :key="link.to"
          :to="link.to"
          class="font-jakarta text-dark text-base font-semibold transition-colors duration-200 hover:text-olive"
          active-class="text-olive"
        >
          {{ link.label }}
        </router-link>
      </div>

      <div class="hidden md:flex items-center gap-4">
        <router-link
          to="/login"
          class="font-jakarta text-olive text-base font-semibold px-4 py-2"
        >
          Iniciar sesión
        </router-link>
        <router-link
          to="/registro"
          class="font-jakarta bg-olive text-white text-base font-semibold px-6 py-2 rounded-xl shadow-[0_4px_24px_-4px_#1c1b1a14] transition-opacity duration-200 hover:opacity-90"
        >
          Comenzar
        </router-link>
      </div>

      <button
        class="md:hidden flex flex-col gap-1.5 p-2"
        @click="toggleMenu"
        aria-label="Abrir menú"
      >
        <span
          class="block h-0.5 w-6 bg-dark rounded transition-transform duration-200"
          :class="{ 'rotate-45 translate-y-2': isMenuOpen }"
        />
        <span
          class="block h-0.5 w-6 bg-dark rounded transition-opacity duration-200"
          :class="{ 'opacity-0': isMenuOpen }"
        />
        <span
          class="block h-0.5 w-6 bg-dark rounded transition-transform duration-200"
          :class="{ '-rotate-45 -translate-y-2': isMenuOpen }"
        />
      </button>
    </div>

    <transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="isMenuOpen"
        class="fixed left-0 right-0 top-20 bg-cream border-t border-gray-200 shadow-lg md:hidden"
      >
        <div class="flex flex-col p-6 gap-4">
          <router-link
            v-for="link in [
              { to: '/', label: 'Inicio' },
              { to: '/catalogo', label: 'Catálogo' },
              { to: '/refugios', label: 'Refugios' },
              { to: '/acerca', label: 'Acerca de' },
            ]"
            :key="link.to"
            :to="link.to"
            class="font-jakarta text-dark text-lg font-semibold py-2 transition-colors duration-200 hover:text-olive"
            active-class="text-olive"
            @click="closeMenu"
          >
            {{ link.label }}
          </router-link>
          <hr class="border-gray-200 my-2">
          <router-link
            to="/login"
            class="font-jakarta text-olive text-lg font-semibold py-2"
            @click="closeMenu"
          >
            Iniciar sesión
          </router-link>
          <router-link
            to="/registro"
            class="font-jakarta bg-olive text-white text-lg font-semibold px-6 py-3 rounded-xl text-center"
            @click="closeMenu"
          >
            Comenzar
          </router-link>
        </div>
      </div>
    </transition>
  </nav>
</template>
