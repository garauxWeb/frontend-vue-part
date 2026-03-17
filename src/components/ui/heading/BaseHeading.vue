<script setup lang="ts">
interface Props {
  type: string ,
  label: string
}

defineProps<Props>()
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100" v-if="type === 'h1'">{{ label }}</h1>
    <h2 class="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100" v-if="type === 'h2'">{{ label }}</h2>
    <h3 class="text-2xl font-bold text-gray-900 dark:text-gray-100" v-if="type === 'h3'">{{ label }}</h3>
  </div>

</template>
