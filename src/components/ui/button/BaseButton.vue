<script setup lang="ts">
import BaseIcon from '@/components/ui/icon/BaseIcon.vue'

interface Props {
  label: string
  variant?: 'primary' | 'secondary' | 'borded' | 'success-bordered' | 'edit' | 'edit-bordered' | 'link' | 'success' | 'danger' | 'danger-bordered'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  icon?: string
  iconPosition?: 'left' | 'right'
  iconSize?: string | number
}

// Disable attribute inheritance so $attrs can be manually bound to the button
defineOptions({
  inheritAttrs: false
})

withDefaults(defineProps<Props>(), {
  iconPosition: 'left',
  iconSize: 20,
  size: 'lg',
})
</script>

<template>
  <button
    v-bind="$attrs"
    :disabled="disabled"
    :class="[
      // Base styles
      'text-xs md:text-md uppercase font-semibold transition-all inline-flex items-center gap-2 rounded-md',

      // Size variants
      size === 'sm' && 'py-1 px-4 text-xs capitalize',
      size === 'md' && 'py-1 px-3 text-sm',
      size === 'lg' && 'py-1 px-4 md:px-5',

      // Color variants
      variant === 'primary'          && 'bg-blue-400 dark:bg-blue-500 text-white hover:bg-blue-500 dark:hover:bg-blue-600',
      variant === 'secondary'        && 'bg-gray-500 dark:bg-gray-600 text-white hover:bg-gray-600 dark:hover:bg-gray-700',
      variant === 'borded'           && 'border border-gray-500 dark:border-gray-400 text-gray-500 dark:text-gray-400 hover:bg-gray-600 dark:hover:bg-gray-500 hover:text-white',
      variant === 'edit'             && 'bg-orange-500 dark:bg-orange-600 text-white hover:bg-gray-600 dark:hover:bg-gray-500',
      variant === 'edit-bordered'    && 'border border-orange-500 dark:border-orange-400 text-orange-500 dark:text-orange-400 hover:bg-orange-500 dark:hover:bg-orange-600 hover:text-white',
      variant === 'link'             && 'text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 text-sm font-medium flex items-center gap-1',
      variant === 'success'          && 'bg-green-500 dark:bg-green-600 text-white hover:bg-green-600 dark:hover:bg-green-700',
      variant === 'success-bordered' && 'border border-green-500 dark:border-green-400 text-green-500 dark:text-green-400 hover:bg-green-500 dark:hover:bg-green-600 hover:text-white',
      variant === 'danger'           && 'bg-red-500 dark:bg-red-600 text-white hover:bg-red-600 dark:hover:bg-red-700',
      variant === 'danger-bordered'  && 'border border-red-500 dark:border-red-400 text-red-500 dark:text-red-400 hover:bg-red-500 dark:hover:bg-red-600 hover:text-white',

      // State
      disabled         && 'opacity-50 cursor-not-allowed hover:bg-gray-500 dark:hover:bg-gray-600',
      iconPosition === 'right' && 'flex-row-reverse',
    ]"
  >
    <BaseIcon v-if="icon" :icon="icon" :size="iconSize" />
    <span>{{ label }}</span>
  </button>
</template>
