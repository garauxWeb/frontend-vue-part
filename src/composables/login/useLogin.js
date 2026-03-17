import { ref, reactive, computed, nextTick, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth/auth.ts'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'

export function useLogin() {
  const authStore = useAuthStore()
  const toast = useToast()
  const { t } = useI18n()

  const showPassword = ref(false)
  const requires2FA = ref(false)
  const codeInput = ref(null)
  const showInactivityBanner = ref(false)

  const form = reactive({ email: '', password: '', code: '' })
  const errors = reactive({ email: '', password: '', code: '' })
  const touched = reactive({ email: false, password: false })

  // Show the inactivity banner if the user was logged out automatically
  onMounted(() => {
    if (authStore.isInactivityLogout) {
      showInactivityBanner.value = true
    }
  })

  const handleCloseBanner = () => {
    showInactivityBanner.value = false
    authStore.clearLogoutReason()
  }

  const isFormValid = computed(() =>
    form.email &&
    form.password &&
    !errors.email &&
    !errors.password &&
    form.password.length >= 8
  )

  const validateEmail = () => {
    touched.email = true
    if (!form.email) { errors.email = t('auth.validation.emailRequired'); return false }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { errors.email = t('auth.validation.emailInvalid'); return false }
    errors.email = ''
    return true
  }

  const validatePassword = () => {
    touched.password = true
    if (!form.password) { errors.password = t('auth.validation.passwordRequired'); return false }
    if (form.password.length < 8) { errors.password = t('auth.validation.passwordMinLength'); return false }
    errors.password = ''
    return true
  }

  const clearEmailError = () => { if (touched.email && errors.email) errors.email = '' }
  const clearPasswordError = () => { if (touched.password && errors.password) errors.password = '' }
  const clearCodeError = () => { errors.code = '' }

  const validateForm = () => validateEmail() && validatePassword()

  const resetLogin = () => {
    requires2FA.value = false
    form.code = ''
    errors.code = ''
  }

  const handleLogin = async () => {
    // Clear logout reason when a new login attempt starts
    authStore.clearLogoutReason()

    // Validate email and password before the first submission
    if (!requires2FA.value) {
      touched.email = true
      touched.password = true
      if (!validateForm()) {
        toast.warning(t('auth.validation.fixErrors'))
        return
      }
    }

    // Validate the 2FA code if the second step is active
    if (requires2FA.value && !form.code) {
      errors.code = t('auth.validation.codeRequired')
      return
    }

    try {
      const credentials = { email: form.email, password: form.password }

      // Append the 2FA code if the second step is active
      if (requires2FA.value) credentials.code = form.code

      const response = await authStore.login(credentials)

      // Backend requires 2FA — show the code input and focus it
      if (response.two_factor) {
        requires2FA.value = true
        await nextTick()
        codeInput.value?.focus()
        toast.info(t('auth.login.enterCode'))
        return
      }

      toast.success(t('auth.login.success'))
    } catch (error) {
      if (error.response?.status === 422) {
        const backendErrors = error.response.data.errors
        if (backendErrors.email) { errors.email = backendErrors.email[0]; requires2FA.value = false }
        if (backendErrors.password) { errors.password = backendErrors.password[0]; requires2FA.value = false }
        if (backendErrors.code) errors.code = backendErrors.code[0]
      } else if (error.response?.status === 401) {
        toast.error(t('auth.login.error'))
        if (requires2FA.value) form.code = ''
      } else {
        toast.error(t('auth.errors.generic'))
      }
      console.error('Login error:', error)
    }
  }

  return {
    authStore, showPassword, requires2FA, codeInput,
    showInactivityBanner, form, errors,
    isFormValid, handleCloseBanner, validateEmail,
    validatePassword, clearEmailError, clearPasswordError,
    clearCodeError, resetLogin, handleLogin
  }
}
