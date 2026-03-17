<script setup lang="ts">
/* Components */
import TaskPriority from '@/components/tasks/elements/TaskPriority.vue'
import BaseButton from '@/components/ui/button/BaseButton.vue'
import DeleteTask from '@/components/tasks/actions/DeleteTask.vue'
import TaskProgressBar from '@/components/tasks/progress-bar/TaskProgressBar.vue'

/* Types */
import type { Task } from '@/types/tasks'

/* Composables */
import { useNavigation } from '@/composables/navigation'
import { formatDate } from '@/utils/common.ts'
import { useModal } from '@/composables/ui/modal/modal.ts'

interface Props {
  task: Task
  path: string
  isSelected?: boolean
  disabled?: boolean
}

interface Emits {
  (e: 'toggle-selection'): void
}

const props = withDefaults(defineProps<Props>(), {
  isSelected: false,
  disabled: false
})

const emit = defineEmits<Emits>()

const { changePage } = useNavigation()
const deleteModal = useModal()

function editTask() {
  changePage(`tasks/${props.task?.id}`, { edit: 'true' })
}

// Emits the toggle-selection event unless the row is disabled
function handleCheckboxChange() {
  if (!props.disabled) emit('toggle-selection')
}

// Stops click propagation to prevent row navigation when interacting with the checkbox
function handleCheckboxClick(event: Event) {
  event.stopPropagation()
}
</script>

<template>
  <tr
    class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
    :class="{
      'bg-blue-50 dark:bg-blue-900/20': isSelected,
      'opacity-50': disabled
    }"
  >
    <!-- Checkbox -->
    <td class="px-6 py-4" @click="handleCheckboxClick">
      <input
        type="checkbox"
        :checked="isSelected"
        :disabled="disabled"
        class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        @change="handleCheckboxChange"
        @click.stop
      />
    </td>

    <!-- Title -->
    <td class="px-6 py-4 cursor-pointer" @click="changePage(`tasks/${task.id}`)">
      <div class="text-sm font-medium text-gray-900 dark:text-gray-400">{{ task.title }}</div>
    </td>

    <!-- Project -->
    <td class="px-6 py-4 cursor-pointer">
      <div class="text-sm font-bold text-gray-900 dark:text-blue-400">{{ task.project }}</div>
    </td>

    <!-- Deadline -->
    <td class="px-6 py-4 whitespace-nowrap">
      <div class="text-sm text-gray-500">{{ formatDate(task.deadline) || '-' }}</div>
    </td>

    <!-- Status -->
    <td class="px-6 py-4 whitespace-nowrap">
      <span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full text-gray-400">
        {{ task.priority }}
      </span>
    </td>

    <!-- Priority -->
    <td class="px-6 py-4 whitespace-nowrap">
      <task-priority :variant="task.priority" />
    </td>

    <!-- Progress -->
    <td class="px-6 py-4 whitespace-nowrap">
      <div class="flex items-center">
        <task-progress-bar :subtasks="task?.subtasks" variant="sm" />
      </div>
    </td>

    <!-- Actions -->
    <td class="px-6 py-4 whitespace-nowrap">
      <base-button
        :label="$t('tasks.common.goToTheTask')"
        icon="mdi:eye-outline"
        iconSize="14"
        variant="borded"
        class="mr-2"
        :disabled="disabled"
        @click="changePage(`tasks/${props.task?.id}`)"
      />
      <base-button
        :label="$t('tasks.common.edit')"
        icon="mdi:pencil"
        iconSize="14"
        variant="edit-bordered"
        class="mr-2"
        :disabled="disabled"
        @click="editTask"
      />
      <base-button
        :label="$t('tasks.common.delete')"
        icon="lucide:trash-2"
        iconSize="14"
        variant="danger-bordered"
        class="mr-2"
        :disabled="disabled"
        data-testid="open-delete-modal"
        @click="deleteModal.open()"
      />
      <delete-task
        v-model="deleteModal.isOpen.value"
        :task="task"
        :path="path"
      />
    </td>
  </tr>
</template>
