<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import LanguageSwitcher from '@/components/layout/LanguageSwitcher.vue'
import BaseIcon from '@/components/ui/icon/BaseIcon.vue'
import { useAuthStore } from '@/stores/auth/auth'
import { useSidebar } from '@/composables/sidebar'
import { useRouter, useRoute } from 'vue-router'
import { useNavigation } from '@/composables/navigation'
import LayoutDarkMode from '@/components/layout/LayoutDarkMode.vue'
import NotificationsBadge from '@/components/notifications/NotificationsBadge.vue'

const authStore = useAuthStore()
const { toggleMobile } = useSidebar()
const router = useRouter()
const route = useRoute()
const isProfileMenuOpen = ref(false)
const profileMenuRef = ref<HTMLElement | null>(null)
const { changePage } = useNavigation()

const toggleProfileMenu = (event: Event) => {
  event.stopPropagation()
  isProfileMenuOpen.value = !isProfileMenuOpen.value
}

const closeProfileMenu = () => {
  isProfileMenuOpen.value = false
}

const handleLogout = async () => {
  await authStore.logout()
  closeProfileMenu()
  router.push('/login')
}

const isActive = (path: string) => {
  if (path === '/') {
    return route.path === '/'
  }
  if (path === '/tasks') {
    return route.path === '/tasks'
  }
  return route.path.startsWith(path)
}

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node

  if (profileMenuRef.value && !profileMenuRef.value.contains(target)) {
    closeProfileMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <header class="bg-white dark:bg-gray-800 shadow-sm fixed top-0 left-0 right-0 z-50 h-16 transition-colors">
    <div class="h-full px-4">
      <div class="flex items-center justify-between h-full">
        <!-- Left section: Menu toggle + Logo -->
        <div class="flex items-center gap-3">
          <!-- Mobile sidebar toggle -->
          <button
            v-if="authStore.isAuthenticated"
            @click="toggleMobile"
            class="lg:hidden p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Toggle sidebar"
          >
            <BaseIcon
              icon="mdi:menu"
              :size="24"
              color="#4b5563"
            />
          </button>

          <!-- Logo -->
          <div class="flex-shrink-0 cursor-pointer" @click="changePage('')">
            <div class="text-xl md:text-2xl font-bold">
              <span class="text-blue-500 uppercase">task</span>
              <span class="text-gray-400 text-sm">me</span>
            </div>
            <div class="text-xs md:text-sm text-gray-600 dark:text-gray-400 hidden sm:block">Simplify your day</div>
          </div>
        </div>

        <!-- Right section: Dark Mode + Language + Profile + Notifications -->
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- Dark Mode Toggle (visible on all screens) -->
          <layout-dark-mode/>

          <!-- Language Switcher (hidden on mobile) -->
          <language-switcher class="hidden sm:block" />

          <!-- User Profile Dropdown -->
          <div v-if="authStore.isAuthenticated" class="relative" ref="profileMenuRef">
            <button
              @click="toggleProfileMenu"
              class="flex items-center focus:outline-none rounded-full"
              :class="{ 'ring-2 ring-blue-400 dark:ring-blue-500': isProfileMenuOpen }"
            >
              <img
                :src="authStore.userImage"
                :alt="authStore.currentUser?.name || 'User'"
                class="w-10 h-10 rounded-full object-cover ring-2 ring-gray-200 dark:ring-gray-700 hover:ring-blue-400 dark:hover:ring-blue-500 transition-all"
              >
            </button>

            <!-- Dropdown Menu -->
            <transition
              enter-active-class="transition ease-out duration-200"
              enter-from-class="transform opacity-0 scale-95"
              enter-to-class="transform opacity-100 scale-100"
              leave-active-class="transition ease-in duration-150"
              leave-from-class="transform opacity-100 scale-100"
              leave-to-class="transform opacity-0 scale-95"
            >
              <div
                v-if="isProfileMenuOpen"
                class="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 dark:ring-gray-700 py-1 z-50"
              >
                <!-- User Info -->
                <div class="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                  <p class="text-sm font-medium text-gray-900 dark:text-white">
                    {{ authStore.currentUser?.name || 'User' }}
                  </p>
                  <p class="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {{ authStore.currentUser?.email || '' }}
                  </p>
                </div>

                <!-- Menu Items -->
                <router-link
                  to="/user"
                  @click="closeProfileMenu"
                  class="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  :class="{ 'bg-blue-50 text-blue-600 dark:bg-blue-900 dark:text-blue-400': isActive('/user') }"
                >
                  <BaseIcon
                    icon="mdi:account-circle"
                    :size="20"
                    :color="isActive('/user') ? '#2563eb' : '#9ca3af'"
                    class="mr-3"
                  />
                  {{ $t('navigation.profile') }}
                </router-link>

                <router-link
                  to="/user/settings"
                  @click="closeProfileMenu"
                  class="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  :class="{ 'bg-blue-50 text-blue-600 dark:bg-blue-900 dark:text-blue-400': isActive('/settings') }"
                >
                  <BaseIcon
                    icon="mdi:cog"
                    :size="20"
                    :color="isActive('/settings') ? '#2563eb' : '#9ca3af'"
                    class="mr-3"
                  />
                  {{ $t('navigation.settings') }}
                </router-link>

                <div class="border-t border-gray-100 dark:border-gray-700 my-1"></div>

                <button
                  @click="handleLogout"
                  class="w-full flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <BaseIcon
                    icon="mdi:logout"
                    :size="20"
                    color="#dc2626"
                    class="mr-3"
                  />
                  {{ $t('navigation.logout') }}
                </button>
              </div>
            </transition>
          </div>

          <!-- Notifications Badge - ULTIMO ELEMENTO (visible on all screens when authenticated) -->
          <notifications-badge v-if="authStore.isAuthenticated">
            <button
              class="relative p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Notifiche"
            >
              <BaseIcon
                icon="mdi:bell"
                :size="24"
              />
            </button>
          </notifications-badge>

          <!-- Login button for non-authenticated users -->
          <router-link
            v-else
            to="/login"
            class="px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
          >
            Login
          </router-link>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.transition-colors {
  transition-property: color, background-color, border-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
</style>
