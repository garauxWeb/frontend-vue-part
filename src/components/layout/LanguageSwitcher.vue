<template>
  <div class="language-switcher">
    <div class="flex items-center">
      <div><base-icon icon="tabler:world" class="mr-2 text-gray-600 dark:text-gray-300"/></div>
      <div v-for="lang in languages" :key="`lang-${lang.value}`"
           class="mr-2 cursor-pointer font-bold text-gray-300 dark:text-gray-600 hover:text-gray-900
     dark:hover:text-gray-100 transition-colors text-sm md:text-base"
           :class="locale === lang.value ? 'text-gray-900 dark:text-white' : ''"
           @click="changeLanguage(lang.value)">
        <!-- Mobile: abbreviation only — Desktop: full name -->
        <span class="md:hidden">{{ lang.value.toUpperCase() }}</span>
        <span class="hidden md:inline">{{ lang.language }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import BaseIcon from '@/components/ui/icon/BaseIcon.vue'

const { locale } = useI18n()

const languages = [
  { value: 'en', language: 'English'  },
  { value: 'de', language: 'Deutsch'  },
  { value: 'it', language: 'Italiano' },
  { value: 'ru', language: 'Русский'  },
]

const changeLanguage = (lang: string) => {
  locale.value = lang
  // Save the user's language preference
  localStorage.setItem('user-locale', lang)
  // Update the HTML lang attribute for accessibility
  document.querySelector('html')?.setAttribute('lang', lang)
}

// Restore the saved language on component mount
const savedLocale = localStorage.getItem('user-locale')
if (savedLocale) {
  locale.value = savedLocale
  document.querySelector('html')?.setAttribute('lang', savedLocale)
}
</script>

<style scoped>
.language-switcher {
  user-select: none;
}
</style>
