import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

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
      path: '/recuperar',
      name: 'recuperar',
      component: () => import('@/views/auth/RecuperarView.vue'),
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
      path: '/refugio/:id',
      name: 'shelter-detail',
      component: () => import('@/views/public/ShelterDetailView.vue'),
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
    {
      path: '/perfil',
      name: 'perfil',
      component: () => import('@/views/auth/ProfileView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login?redirect=/perfil')
        next()
      },
    },
    {
      path: '/perfil/editar',
      name: 'editar-perfil',
      component: () => import('@/views/auth/EditarPerfilView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login?redirect=/perfil/editar')
        next()
      },
    },
    {
      path: '/adoptar/:id',
      name: 'adoptar',
      component: () => import('@/views/auth/AdoptarView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next(`/login?redirect=/adoptar/${_to.params.id}`)
        next()
      },
    },
    {
      path: '/panel-refugio/:shelterId',
      name: 'panel-refugio',
      component: () => import('@/views/auth/PanelRefugioView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next(`/login?redirect=/panel-refugio/${_to.params.shelterId}`)
        next()
      },
    },
    {
      path: '/adopcion-exitosa',
      name: 'adopcion-exitosa',
      component: () => import('@/views/auth/AdopcionExitosaView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login')
        next()
      },
    },
    {
      path: '/apadrinar/:id',
      name: 'apadrinar',
      component: () => import('@/views/auth/ApadrinarView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next(`/login?redirect=/apadrinar/${_to.params.id}`)
        next()
      },
    },
    {
      path: '/apadrinamiento-exitoso',
      name: 'apadrinamiento-exitoso',
      component: () => import('@/views/auth/ApadrinamientoExitosaView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login')
        next()
      },
    },
    {
      path: '/voluntariado',
      name: 'voluntariado',
      component: () => import('@/views/auth/VoluntariadoView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login?redirect=/voluntariado')
        next()
      },
    },
    {
      path: '/voluntariado/inscribirse/:id',
      name: 'inscribir-voluntariado',
      component: () => import('@/views/auth/InscribirVoluntariadoView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next(`/login?redirect=/voluntariado/inscribirse/${_to.params.id}`)
        next()
      },
    },
    {
      path: '/voluntariado-exitoso',
      name: 'voluntariado-exitoso',
      component: () => import('@/views/auth/VoluntariadoExitosaView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login')
        next()
      },
    },
    {
      path: '/solicitar-refugio',
      name: 'solicitar-refugio',
      component: () => import('@/views/auth/SolicitarRefugioView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login?redirect=/solicitar-refugio')
        next()
      },
    },
    {
      path: '/panel-admin',
      name: 'panel-admin',
      component: () => import('@/views/auth/PanelAdminView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login?redirect=/panel-admin')
        if (!auth.user?.roles?.includes('admin')) return next('/')
        next()
      },
    },
    {
      path: '/solicitud-enviada',
      name: 'solicitud-enviada',
      component: () => import('@/views/auth/SolicitudEnviadaView.vue'),
      beforeEnter: (_to, _from, next) => {
        const auth = useAuthStore()
        if (!auth.isAuthenticated) return next('/login')
        next()
      },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/public/NotFoundView.vue'),
    },
  ],
})

export default router
