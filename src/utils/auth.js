import { useAuthStore } from '@/stores/auth'

export function requireAuth(toRedirect) {
  return (to, from, next) => {
    const auth = useAuthStore()
    if (!auth.isAuthenticated) {
      const path = typeof toRedirect === 'function' ? toRedirect(to) : toRedirect
      return next(path ? `/login?redirect=${encodeURIComponent(path)}` : '/login')
    }
    next()
  }
}

export function requireAdmin(to, from, next) {
  const auth = useAuthStore()
  if (!auth.user?.roles?.includes('ADMIN')) return next('/')
  next()
}

export function requireRole(...roles) {
  return async (to, from, next) => {
    const auth = useAuthStore()
    await auth.restoreSession()
    if (!auth.user?.roles?.some(r => roles.includes(r))) return next('/perfil')
    next()
  }
}

export function requireShelterOwner(shelterIdParam) {
  return async (to, from, next) => {
    const auth = useAuthStore()
    await auth.restoreSession()
    const shelterIdInUrl = to.params[shelterIdParam]
    const userShelterId = auth.user?.shelterId

    if (userShelterId && shelterIdInUrl === userShelterId) {
      return next()
    }

    if (userShelterId && shelterIdInUrl !== userShelterId) {
      return next(`/panel-refugio/${userShelterId}`)
    }

    return next('/perfil')
  }
}
