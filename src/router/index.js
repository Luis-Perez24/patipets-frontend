import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
    },
    {
      path: '/catalogo',
      name: 'catalogo',
      component: () => import('@/views/public/CatalogoView.vue'),
    },
    {
      path: '/refugios',
      name: 'refugios',
      component: () => import('@/views/public/RefugiosView.vue'),
    },
    {
      path: '/acerca',
      name: 'acerca',
      component: () => import('@/views/public/AcercaView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
    },
    {
      path: '/registro',
      name: 'registro',
      component: () => import('@/views/auth/RegistroView.vue'),
    },
    {
      path: '/privacidad',
      name: 'privacidad',
      component: () => import('@/views/public/PrivacidadView.vue'),
    },
    {
      path: '/terminos',
      name: 'terminos',
      component: () => import('@/views/public/TerminosView.vue'),
    },
    {
      path: '/contacto',
      name: 'contacto',
      component: () => import('@/views/public/ContactoView.vue'),
    },
    {
      path: '/animal/:id',
      name: 'animal-detail',
      component: () => import('@/views/public/AnimalDetailView.vue'),
    },
  ],
})

export default router
