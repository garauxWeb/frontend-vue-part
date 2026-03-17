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
    <BaseIcon
      icon="mdi:flag"
      :class="[
        'w-5 h-5',
        variant === 'low' && 'text-green-500',
        variant === 'medium' && 'text-orange-400',
        variant === 'high' && 'text-red-500',
      ]"
    />
    <span
      class="py-1 px-3 rounded-full text-sm font-medium"
      :class="[
        variant === 'low' && 'bg-green-100 text-green-700',
        variant === 'medium' && 'bg-orange-100 text-orange-700',
        variant === 'high' && 'bg-red-100 text-red-700',
      ]"
    >
       {{ $t(`tasks.priority.${variant}`) }}

    </span>
  </div>
</template>

<style scoped>

</style>
