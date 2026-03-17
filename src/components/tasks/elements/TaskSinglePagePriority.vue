<script setup lang="ts">

interface Props {
  variant?: 'low' | 'medium' | 'high'
}

withDefaults(defineProps<Props>(), {
  variant: 'medium'
})


</script>

<template>
  <div class="inline-flex items-center gap-2">
      <span
        class="px-2 py-1 rounded-md font-medium"
        :class="[
        variant === 'low' && 'bg-green-100 text-green-700',
        variant === 'medium' && 'bg-orange-100 text-orange-700',
        variant === 'high' && 'bg-red-100 text-red-700',
      ]"
      >
        {{ $t(`tasks.priority.${variant}`) }}
      </span
      >
  </div>
</template>

<style scoped>

</style>
