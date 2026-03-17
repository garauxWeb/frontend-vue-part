<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

interface Props {
  modelValue: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  label?: string
  labelPosition?: 'left' | 'right'
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  size: 'md',
  labelPosition: 'right'
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const {t } = useI18n()

const sizeClasses = computed(() => {
  const sizes = {
    sm: {
      switch: 'w-9 h-5',
      circle: 'w-4 h-4',
      translate: 'translate-x-4'
    },
    md: {
      switch: 'w-11 h-6',
      circle: 'w-5 h-5',
      translate: 'translate-x-5'
    },
    lg: {
      switch: 'w-14 h-7',
      circle: 'w-6 h-6',
      translate: 'translate-x-7'
    }
  }
  return sizes[props.size]
})

function toggle() {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue)
  }
}
</script>

<template>
  <div class="inline-flex items-center gap-3 dark:text-gray-200">
    <span class="text-sm">{{ !modelValue ? t('tasks.common.task_in_progress'): t('tasks.common.task_completed')}}</span>
    <!-- Toggle Switch -->
    <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :disabled="disabled"
      @click="toggle"
      :class="[
        sizeClasses.switch,
        'relative inline-flex items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        modelValue ? 'bg-blue-600 dark:bg-green-500' : 'bg-gray-200 dark:bg-gray-500',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      ]"
    >
      <span
        :class="[
          sizeClasses.circle,
          'inline-block rounded-full bg-white dark:bg-gray-400 shadow-lg text-sm  transform transition-transform duration-200 ease-in-out',
          modelValue ? sizeClasses.translate : 'translate-x-0.5'
        ]"
      />
    </button>
  </div>
</template>
