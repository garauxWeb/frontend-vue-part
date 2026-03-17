<template>
  <div class="h-[60vh] md:h-[90vh] flex items-center justify-center px-4 sm:px-0">
    <div class="w-full max-w-md flex items-center">
      <div class="bg-white shadow-lg rounded-lg px-6 sm:px-8 pt-6 sm:pt-6 pb-8 w-full">

        <!-- Inactivity logout banner -->
        <InactivityLogoutBanner
          v-if="showInactivityBanner"
          @close="handleCloseBanner"
        />

        <!-- Header -->
        <div class="mb-6 text-center">
          <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">
            {{ requires2FA ? $t('auth.login.twoFactorTitle') : $t('auth.login.title') }}
          </h2>
          <p class="text-gray-600 mt-2 text-sm sm:text-base">
            {{ requires2FA ? $t('auth.login.twoFactorSubtitle') : $t('auth.login.subtitle') }}
          </p>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleLogin" novalidate>

          <!-- Email (hidden when 2FA is required) -->
          <div v-if="!requires2FA" class="mb-4">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="email">
              {{ $t('auth.login.email') }} <span class="text-red-500">*</span>
            </label>
            <input
              id="email"
              data-testid="login-email"
              autocomplete="email"
              v-model="form.email"
              type="email"
              :placeholder="$t('auth.login.emailPlaceholder')"
              class="shadow appearance-none border rounded w-full py-3 sm:py-2 px-3 text-gray-700 text-base sm:text-sm leading-tight focus:outline-none focus:ring-2 transition-all"
              :class="[
                errors.email
                  ? 'border-red-500 focus:ring-red-300'
                  : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
              ]"
              @blur="validateEmail"
              @input="clearEmailError"
            />
            <p v-if="errors.email" class="text-red-500 text-xs italic mt-1 flex items-center gap-1">
              <BaseIcon icon="mdi:alert-circle" :size="14" />
              {{ errors.email }}
            </p>
          </div>

          <!-- Password (hidden when 2FA is required) -->
          <div v-if="!requires2FA" class="mb-6">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="password">
              {{ $t('auth.login.password') }} <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <input
                id="password"
                data-testid="login-password"
                autocomplete="current-password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                :placeholder="$t('auth.login.passwordPlaceholder')"
                class="shadow appearance-none border rounded w-full py-3 sm:py-2 px-3 pr-10 text-gray-700 text-base sm:text-sm leading-tight focus:outline-none focus:ring-2 transition-all"
                :class="[
                  errors.password
                    ? 'border-red-500 focus:ring-red-300'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                ]"
                @blur="validatePassword"
                @input="clearPasswordError"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-600 hover:text-gray-800 transition-colors"
                :aria-label="showPassword ? $t('auth.login.hidePassword') : $t('auth.login.showPassword')"
              >
                <BaseIcon
                  :icon="showPassword ? 'mdi:eye-off' : 'mdi:eye'"
                  :size="22"
                />
              </button>
            </div>
            <p v-if="errors.password" class="text-red-500 text-xs italic mt-1 flex items-center gap-1">
              <BaseIcon icon="mdi:alert-circle" :size="14" />
              {{ errors.password }}
            </p>
          </div>

          <!-- 2FA code input (shown only when 2FA is required) -->
          <div v-if="requires2FA" class="mb-6">
            <label class="block text-gray-700 text-sm font-bold mb-2" for="code">
              {{ $t('auth.login.twoFactorCode') }} <span class="text-red-500">*</span>
            </label>
            <input
              id="code"
              ref="codeInput"
              autocomplete="one-time-code"
              v-model="form.code"
              type="text"
              inputmode="numeric"
              maxlength="6"
              :placeholder="$t('auth.login.twoFactorCodePlaceholder')"
              class="shadow appearance-none border rounded w-full py-3 sm:py-2 px-3 text-gray-700 text-base sm:text-sm leading-tight focus:outline-none focus:ring-2 transition-all text-center tracking-widest text-2xl font-mono"
              :class="[
                errors.code
                  ? 'border-red-500 focus:ring-red-300'
                  : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
              ]"
              @input="clearCodeError"
            />
            <p v-if="errors.code" class="text-red-500 text-xs italic mt-1 flex items-center gap-1">
              <BaseIcon icon="mdi:alert-circle" :size="14" />
              {{ errors.code }}
            </p>
            <p class="text-gray-500 text-xs mt-2 text-center">
              {{ $t('auth.login.twoFactorHelp') }}
            </p>
          </div>

          <!-- Global backend error message -->
          <div
            v-if="authStore.error"
            class="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded flex items-start gap-2"
          >
            <BaseIcon icon="mdi:alert-circle" :size="20" class="flex-shrink-0 mt-0.5" />
            <span class="text-sm sm:text-base">{{ authStore.error }}</span>
          </div>

          <!-- Submit button -->
          <div class="mb-4">
            <BaseButton
              data-testid="login-submit"
              type="submit"
              :label="authStore.loading ? $t('auth.login.loading') : (requires2FA ? $t('auth.login.verify') : $t('auth.login.submit'))"
              variant="primary"
              :disabled="authStore.loading || (!requires2FA && !isFormValid) || (requires2FA && !form.code)"
              :icon="authStore.loading ? 'svg-spinners:ring-resize' : (requires2FA ? 'mdi:shield-check' : 'mdi:login')"
              class="w-full justify-center py-3 sm:py-2.5 text-base sm:text-sm"
            />
          </div>

          <!-- Register link or back to login -->
          <div v-if="!requires2FA" class="text-center">
            <p class="text-gray-600 text-sm">
              {{ $t('auth.login.noAccount') }}
              <router-link
                to="/register"
                class="text-blue-500 hover:text-blue-700 font-semibold transition-colors"
              >
                {{ $t('auth.login.register') }}
              </router-link>
            </p>
          </div>

          <div v-else class="text-center">
            <button
              type="button"
              @click="resetLogin"
              class="text-blue-500 hover:text-blue-700 text-sm font-semibold transition-colors"
            >
              {{ $t('auth.login.backToLogin') }}
            </button>
          </div>

        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useLogin } from '@/composables/login/useLogin.js'
import BaseButton from '@/components/ui/button/BaseButton.vue'
import BaseIcon from '@/components/ui/icon/BaseIcon.vue'
import InactivityLogoutBanner from '@/components/auth/InactivityLogoutBanner.vue'

const {
  authStore, showPassword, requires2FA, codeInput,
  showInactivityBanner, form, errors,
  isFormValid, handleCloseBanner, validateEmail,
  validatePassword, clearEmailError, clearPasswordError,
  clearCodeError, resetLogin, handleLogin
} = useLogin()
</script>

<style scoped>
/* Prevent iOS from auto-zooming on input focus */
@media screen and (max-width: 640px) {
  input[type="email"],
  input[type="password"],
  input[type="text"] {
    font-size: 16px;
  }
}
</style>
