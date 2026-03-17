<script setup lang="ts">
import type { Subtask } from '@/types/tasks'

interface Props {
  subtasks?: Subtask[]
  variant: string
}

const props = defineProps<Props>()

// Returns the percentage of completed subtasks (0–100)
function getProgressPercentage() {
  if (!props.subtasks || props.subtasks.length === 0) return 0
  const completed = props.subtasks.filter(s => s.completed).length
  return Math.round((completed / props.subtasks.length) * 100)
}

// Returns the number of completed subtasks
function getCompletedCount() {
  if (!props.subtasks) return 0
  return props.subtasks.filter(s => s.completed).length
}

// Returns the total number of subtasks
function getTotalCount() {
  return props.subtasks?.length || 0
}
</script>

<template>
  <!-- Large variant: thin blue bar with count label -->
  <div v-if="variant === 'lg'" class="mt-6">
    <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
      <span>{{ $t('tasks.subTasks.subtaskProgress') || 'Progress' }}</span>
      <span>{{ getCompletedCount() }} of {{ getTotalCount() }} completed</span>
    </div>
    <div class="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1">
      <div
        class="bg-blue-500 dark:bg-blue-400 h-1 rounded-full transition-all duration-300"
        :style="{ width: `${getProgressPercentage()}%` }"
      ></div>
    </div>
  </div>

  <!-- Small variant: green gradient bar with percentage label -->
  <div v-if="variant === 'sm'" class="w-full">
    <div class="flex items-center gap-2 w-full">
      <div class="flex-1 h-3 bg-gray-200 dark:bg-gray-600 rounded-sm overflow-hidden">
        <div
          class="h-full transition-all duration-500 bg-gradient-to-r from-green-300 to-green-600 dark:from-green-400 dark:to-green-500"
          :style="{ width: getProgressPercentage() + '%' }"
        ></div>
      </div>
      <span class="text-sm font-semibold min-w-[45px] text-right text-gray-700 dark:text-gray-300">
        {{ getProgressPercentage() }}%
      </span>
    </div>
  </div>
</template>
