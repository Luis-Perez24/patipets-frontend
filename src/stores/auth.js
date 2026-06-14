import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { AuthRepository } from '@/infrastructure/repositories/AuthRepository'
import { RegisterUseCase } from '@/application/use-cases/auth/RegisterUseCase'

const authRepo = new AuthRepository()
const registerUseCase = new RegisterUseCase(authRepo)

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = ref(false)

  const initials = computed(() => {
    if (!user.value) return ''
    return user.value.initials || ''
  })

  async function login(userData) {
    const domainUser = await authRepo.login(userData.email, userData.password || '')
    user.value = { ...domainUser, name: userData.name || domainUser.name }
    isAuthenticated.value = true
  }

  async function register(userData) {
    const domainUser = await registerUseCase.execute(userData)
    user.value = { ...domainUser, name: userData.name || domainUser.name }
    isAuthenticated.value = true
  }

  async function restoreSession() {
    const currentUser = await authRepo.getCurrentUser()
    if (currentUser) {
      user.value = currentUser
      isAuthenticated.value = true
    }
  }

  function logout() {
    authRepo.logout()
    user.value = null
    isAuthenticated.value = false
  }

  async function activarRol(rol) {
    const updatedUser = await authRepo.activarRol(rol)
    user.value = { ...user.value, roles: updatedUser.roles }
  }

  return { user, isAuthenticated, initials, login, register, restoreSession, logout, activarRol }
})
