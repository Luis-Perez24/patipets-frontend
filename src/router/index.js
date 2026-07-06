import { createRouter, createWebHistory } from 'vue-router'
import { requireAuth, requireAdmin, requireRole, requireShelterOwner, requireNoRefugio } from '@/utils/auth'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/public/HomeView.vue') },
    { path: '/catalogo', name: 'catalogo', component: () => import('@/views/public/CatalogoView.vue') },
    { path: '/refugios', name: 'refugios', component: () => import('@/views/public/RefugiosView.vue') },
    { path: '/acerca', name: 'acerca', component: () => import('@/views/public/AcercaView.vue') },
    { path: '/login', name: 'login', component: () => import('@/views/auth/LoginView.vue') },
    { path: '/registro', name: 'registro', component: () => import('@/views/auth/RegistroView.vue') },
    { path: '/recuperar', name: 'recuperar', component: () => import('@/views/auth/RecuperarView.vue') },
    { path: '/restablecer', name: 'restablecer', component: () => import('@/views/auth/RestablecerPasswordView.vue') },
    { path: '/privacidad', name: 'privacidad', component: () => import('@/views/public/PrivacidadView.vue') },
    { path: '/terminos', name: 'terminos', component: () => import('@/views/public/TerminosView.vue') },
    { path: '/refugio/:id', name: 'shelter-detail', component: () => import('@/views/public/ShelterDetailView.vue') },
    { path: '/contacto', name: 'contacto', component: () => import('@/views/public/ContactoView.vue') },
    { path: '/animal/:id', name: 'animal-detail', component: () => import('@/views/public/AnimalDetailView.vue') },
    { path: '/perfil', name: 'perfil', component: () => import('@/views/auth/ProfileView.vue'), beforeEnter: requireAuth('/perfil') },
    { path: '/perfil/editar', name: 'editar-perfil', component: () => import('@/views/auth/EditarPerfilView.vue'), beforeEnter: requireAuth('/perfil/editar') },
    { path: '/adoptar/:id', name: 'adoptar', component: () => import('@/views/auth/AdoptarView.vue'), beforeEnter: [requireAuth(to => `/adoptar/${to.params.id}`), requireRole('CIUDADANO')] },
    { path: '/panel-refugio/:shelterId', name: 'panel-refugio', component: () => import('@/views/auth/PanelRefugioView.vue'), beforeEnter: [requireAuth(to => `/panel-refugio/${to.params.shelterId}`), requireRole('REFUGIO'), requireShelterOwner('shelterId')] },
    { path: '/panel-refugio/:shelterId/editar', name: 'editar-refugio', component: () => import('@/views/auth/EditarRefugioView.vue'), beforeEnter: [requireAuth(to => `/panel-refugio/${to.params.shelterId}/editar`), requireRole('REFUGIO'), requireShelterOwner('shelterId')] },
    { path: '/adopcion-exitosa', name: 'adopcion-exitosa', component: () => import('@/views/auth/AdopcionExitosaView.vue'), beforeEnter: [requireAuth(), requireRole('CIUDADANO')] },
    { path: '/apadrinar/:id', name: 'apadrinar', component: () => import('@/views/auth/ApadrinarView.vue'), beforeEnter: [requireAuth(to => `/apadrinar/${to.params.id}`), requireRole('PADRINO')] },
    { path: '/apadrinamiento-exitoso', name: 'apadrinamiento-exitoso', component: () => import('@/views/auth/ApadrinamientoExitosaView.vue'), beforeEnter: [requireAuth(), requireRole('PADRINO')] },
    { path: '/voluntariado', name: 'voluntariado', component: () => import('@/views/auth/VoluntariadoView.vue'), beforeEnter: [requireAuth('/voluntariado'), requireRole('VOLUNTARIO', 'PADRINO')] },
    { path: '/voluntariado/inscribirse/:id', name: 'inscribir-voluntariado', component: () => import('@/views/auth/InscribirVoluntariadoView.vue'), beforeEnter: [requireAuth(to => `/voluntariado/inscribirse/${to.params.id}`), requireRole('VOLUNTARIO', 'PADRINO')] },
    { path: '/voluntariado-exitoso', name: 'voluntariado-exitoso', component: () => import('@/views/auth/VoluntariadoExitosaView.vue'), beforeEnter: [requireAuth(), requireRole('VOLUNTARIO', 'PADRINO')] },
    { path: '/solicitar-refugio', name: 'solicitar-refugio', component: () => import('@/views/auth/SolicitarRefugioView.vue'), beforeEnter: [requireAuth('/solicitar-refugio'), requireNoRefugio] },
    { path: '/panel-admin', name: 'panel-admin', component: () => import('@/views/auth/PanelAdminView.vue'), beforeEnter: [requireAuth('/panel-admin'), requireAdmin] },
    { path: '/solicitud-enviada', name: 'solicitud-enviada', component: () => import('@/views/auth/SolicitudEnviadaView.vue'), beforeEnter: requireAuth() },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/public/NotFoundView.vue') },
  ],
})

router.beforeEach(async () => {
  const auth = useAuthStore()
  await auth.ensureSession()
})

export default router
