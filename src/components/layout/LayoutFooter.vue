<script setup lang="ts">
import {currentYear} from '@/constants/common.js'
</script>

<template>
  <footer class="bg-gray-800 dark:bg-gray-950 mt-auto text-white fixed bottom-0 w-full transition-colors">
    <div class="max-w-7xl mx-auto px-4 py-4 text-center text-sm">
      © {{ currentYear }} <span class="text-white uppercase">task</span><span class="text-xs">me</span>
    </div>
  </footer>
</template>
