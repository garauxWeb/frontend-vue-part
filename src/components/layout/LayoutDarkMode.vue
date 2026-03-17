<script setup lang="ts">
import { useDark, useToggle } from '@vueuse/core'
import BaseIcon from '@/components/ui/icon/BaseIcon.vue'

const isDark = useDark()
const toggleDarkMode = useToggle(isDark)
</script>

<template>
  <button
    @click="toggleDarkMode()"
    class="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
    :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
  >
    <BaseIcon
      :icon="isDark ? 'mdi:weather-sunny' : 'mdi:weather-night'"
      :size="20"
      :color="isDark ? '#fbbf24' : '#4b5563'"
    />
  </button>
</template>
