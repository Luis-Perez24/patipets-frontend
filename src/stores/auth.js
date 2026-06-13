import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { AuthRepository } from '@/infrastructure/repositories/AuthRepository'

const authRepo = new AuthRepository()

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

  function logout() {
    authRepo.logout()
    user.value = null
    isAuthenticated.value = false
  }

  return { user, isAuthenticated, initials, login, logout }
})
