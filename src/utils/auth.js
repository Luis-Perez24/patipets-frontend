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
    if (!auth.user?.roles?.some(r => roles.includes(r))) return next({ path: '/perfil', query: { rolRequerido: roles[0], motivo: to.name } })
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

export function requireNoRefugio(to, from, next) {
  const auth = useAuthStore()
  if (auth.user?.roles?.includes('REFUGIO')) {
    const id = auth.user.shelterId
    return next(id ? `/panel-refugio/${id}` : '/perfil')
  }
  next()
}
