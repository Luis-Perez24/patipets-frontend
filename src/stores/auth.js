import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { LoginUseCase } from '@/application/use-cases/auth/LoginUseCase'
import { LogoutUseCase } from '@/application/use-cases/auth/LogoutUseCase'
import { RegisterUseCase } from '@/application/use-cases/auth/RegisterUseCase'
import { useRepositories } from '@/composables/useRepositories'

const { auth: authRepo } = useRepositories()
const loginUseCase = new LoginUseCase(authRepo)
const logoutUseCase = new LogoutUseCase(authRepo)
const registerUseCase = new RegisterUseCase(authRepo)

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = ref(false)

  const initials = computed(() => {
    if (!user.value) return ''
    return user.value.initials || ''
  })

  async function login(userData) {
    const domainUser = await loginUseCase.execute(userData.email, userData.password || '')
    user.value = domainUser
    isAuthenticated.value = true
    hasRestoredSession = true
  }

  async function register(userData) {
    const domainUser = await registerUseCase.execute(userData)
    user.value = { ...domainUser, name: userData.name || domainUser.name }
    isAuthenticated.value = true
    hasRestoredSession = true
  }

  async function restoreSession() {
    const currentUser = await authRepo.getCurrentUser()
    if (currentUser) {
      user.value = currentUser
      isAuthenticated.value = true
    }
  }

  let sessionPromise = null
  let hasRestoredSession = false

  function ensureSession() {
    if (hasRestoredSession) return Promise.resolve()

    if (!sessionPromise) {
      sessionPromise = restoreSession().catch(e => {
        console.warn('ensureSession error:', e)
      }).finally(() => {
        sessionPromise = null
        hasRestoredSession = true
      })
    }
    return sessionPromise
  }

  async function logout() {
    try {
      await logoutUseCase.execute()
    } catch (e) {
      console.error('Logout error', e)
    } finally {
      user.value = null
      isAuthenticated.value = false
      sessionPromise = null
      hasRestoredSession = false
    }
  }

  async function activarRol(rol) {
    const updatedUser = await authRepo.activarRol(rol)
    user.value = { ...user.value, roles: updatedUser.roles }
  }

  return { user, isAuthenticated, initials, login, register, restoreSession, ensureSession, logout, activarRol }
})
