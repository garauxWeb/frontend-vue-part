import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import router from '@/router'
import { useDashboardStore } from '@/stores/dashboard/dashboardStore'
import { isPWAInstalled } from '@/utils/device'

interface User {
  id: number
  name: string
  email: string
  image_url?: string
  role?: string
  created_at?: string
  updated_at?: string
}

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterCredentials extends LoginCredentials {
  name: string
  password_confirmation: string
}

export const useAuthStore = defineStore('auth', () => {

  // ==================== STATE ====================

  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)
  const logoutReason = ref<'inactivity' | 'manual' | null>(null)

  // ==================== GETTERS ====================

  const isAuthenticated = computed(() => !!token.value)
  const currentUser = computed(() => user.value)
  const isAdministrator = computed(() => user.value?.role === 'administrator')
  const isInactivityLogout = computed(() => logoutReason.value === 'inactivity')

  // Returns the full image URL, supporting both absolute and relative paths
  const userImage = computed((): string => {
    if (!user.value?.image_url) return ''

    if (user.value.image_url.startsWith('http')) {
      return user.value.image_url
    }

    return `${import.meta.env.VITE_BASE_URL_IMAGE}${user.value.image_url}`
  })

  // Returns the user's initials (e.g. "John Doe" → "JD")
  const userInitials = computed<string>(() => {
    if (!user.value?.name) return 'U'

    const nameParts = user.value.name
      .trim()
      .split(' ')
      .filter(part => part.length > 0)

    if (nameParts.length <= 1) {
      return nameParts[0]?.[0]?.toUpperCase() ?? 'U'
    }

    const firstInitial = nameParts[0]?.[0]
    const lastInitial = nameParts[nameParts.length - 1]?.[0]

    if (!firstInitial || !lastInitial) return 'U'

    return (firstInitial + lastInitial).toUpperCase()
  })

  // ==================== HELPERS ====================

  // Persists auth data to state and localStorage
  function setAuthData(data: { token: string; user: User }) {
    token.value = data.token
    user.value = data.user
    localStorage.setItem('auth_token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  // Clears auth data from state and localStorage
  function clearAuth() {
    token.value = null
    user.value = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
  }

  function clearLogoutReason() {
    logoutReason.value = null
    sessionStorage.removeItem('logout_reason')
  }

  // ==================== ACTIONS ====================

  // Restores auth state from localStorage on app boot
  function initializeAuth() {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        user.value = JSON.parse(savedUser)
      } catch (e) {
        console.error('Error parsing user from localStorage:', e)
        clearAuth()
      }
    }

    const savedLogoutReason = sessionStorage.getItem('logout_reason')
    if (savedLogoutReason === 'inactivity') {
      logoutReason.value = 'inactivity'
    }
  }

  async function register(credentials: RegisterCredentials) {
    loading.value = true
    error.value = null
    try {
      const data = await authApi.register(credentials)
      setAuthData(data)

      const dashboardStore = useDashboardStore()
      await dashboardStore.loadDashboard()

      router.push('/')
      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Registration failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function login(credentials: LoginCredentials) {
    loading.value = true
    error.value = null
    try {
      const deviceType = isPWAInstalled() ? 'pwa' : 'browser'
      const data = await authApi.login({ ...credentials, device_type: deviceType })

      // If 2FA is required, return early without storing the token
      if (data.two_factor) {
        return data
      }

      setAuthData(data)

      const dashboardStore = useDashboardStore()
      await dashboardStore.loadDashboard()

      router.push('/')
      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Invalid credentials'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Supports both manual and inactivity-triggered logout
  async function logout(reason: 'inactivity' | 'manual' = 'manual') {
    loading.value = true
    try {
      await authApi.logout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      logoutReason.value = reason
      if (reason === 'inactivity') {
        sessionStorage.setItem('logout_reason', reason)
      }

      clearAuth()
      router.push('/login')
      loading.value = false
    }
  }

  async function fetchUser() {
    loading.value = true
    error.value = null
    try {
      const data = await authApi.getUser()
      user.value = data
      localStorage.setItem('user', JSON.stringify(data))
      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to fetch user'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateProfile(profileData: FormData) {
    loading.value = true
    error.value = null
    try {
      const data = await authApi.updateProfile(profileData)
      user.value = data.user
      localStorage.setItem('user', JSON.stringify(data.user))
      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to update profile'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function deleteProfileImage() {
    loading.value = true
    error.value = null
    try {
      const data = await authApi.deleteProfileImage()
      user.value = data.user
      localStorage.setItem('user', JSON.stringify(data.user))
      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to delete profile image'
      throw err
    } finally {
      loading.value = false
    }
  }

  // ==================== TWO-FACTOR AUTHENTICATION ====================

  async function enable2FA() {
    loading.value = true
    error.value = null
    try {
      return await authApi.enable2FA()
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to enable 2FA'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function disable2FA() {
    loading.value = true
    error.value = null
    try {
      return await authApi.disable2FA()
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to disable 2FA'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function get2FAQrCode() {
    loading.value = true
    error.value = null
    try {
      return await authApi.get2FAQrCode()
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to retrieve QR code'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function getRecoveryCodes() {
    loading.value = true
    error.value = null
    try {
      return await authApi.getRecoveryCodes()
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to retrieve recovery codes'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function regenerateRecoveryCodes() {
    loading.value = true
    error.value = null
    try {
      return await authApi.regenerateRecoveryCodes()
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to regenerate recovery codes'
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    // State
    user,
    token,
    loading,
    error,
    logoutReason,
    // Getters
    isAuthenticated,
    currentUser,
    userImage,
    isAdministrator,
    isInactivityLogout,
    userInitials,
    // Actions
    initializeAuth,
    register,
    login,
    logout,
    fetchUser,
    updateProfile,
    deleteProfileImage,
    clearAuth,
    clearLogoutReason,
    // Two-Factor Authentication
    enable2FA,
    disable2FA,
    get2FAQrCode,
    getRecoveryCodes,
    regenerateRecoveryCodes,
  }
})
