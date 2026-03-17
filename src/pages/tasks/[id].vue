<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'

/* Components */
import TaskMainContent from '@/components/tasks/pages/single-task/TaskMainContent.vue'
import TaskSidebar from '@/components/tasks/pages/single-task/TaskSidebar.vue'
import BaseIcon from '@/components/ui/icon/BaseIcon.vue'
import TaskSinglePagePriority from '@/components/tasks/elements/TaskSinglePagePriority.vue'
import TaskProgressBar from '@/components/tasks/progress-bar/TaskProgressBar.vue'
import TaskModal from '@/components/tasks/modal/TaskModal.vue'
import DeleteTask from '@/components/tasks/actions/DeleteTask.vue'
import SingleTaskSkeleton from '@/components/skeletons/SingleTaskSkeleton.vue'

/* Composables */
import { useNavigation } from '@/composables/navigation'
import { useDateFormat } from '@/composables/common/date.ts'
import { useModal } from '@/composables/ui/modal/modal.ts'

/* Stores */
import { useTaskStore } from '@/stores/tasks/taskStore'

/* Types */
import type { Task } from '@/types/tasks'

const taskStore = useTaskStore()
const { task, loading } = storeToRefs(taskStore)
const route = useRoute()
const { changePage, goBack } = useNavigation()
const { formatDate } = useDateFormat()
const deleteModal = useModal()

const showTaskModal = ref(false)
const isCreating = ref(false)

// Opens the modal in edit mode for the current task
function openEditModal() {
  isCreating.value = false
  showTaskModal.value = true
}

// Opens the modal in create mode for a new task
function openCreateModal() {
  isCreating.value = true
  showTaskModal.value = true
}

async function loadTask(id: string) {
  await taskStore.fetchTask(id)
}

// After saving: navigate to the new task if creating, or reload if editing
function handleTaskSaved(savedTask: Task) {
  showTaskModal.value = false
  if (isCreating.value) {
    changePage(`tasks/${savedTask.id}`)
  } else {
    loadTask(route.params.id as string)
  }
}

// Reload task data when navigating between tasks without unmounting the component
watch(
  () => route.params.id,
  (newId) => {
    if (newId) loadTask(newId as string)
  }
)

onMounted(async () => {
  await loadTask(route.params.id as string)
})
</script>

<template>
  <div class="min-h-screen bg-white dark:bg-gray-900">

    <!-- Loading skeleton -->
    <div v-if="loading" class="max-w-8xl mx-auto">
      <single-task-skeleton />
    </div>

    <!-- Task detail -->
    <div v-else-if="task">

      <!-- Sticky header -->
      <header class="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-10">
        <div class="max-w-8xl mx-auto px-4 sm:px-6 py-3 sm:py-4">

          <!-- Top navigation -->
          <div class="flex items-center justify-between mb-4 sm:mb-6">
            <button
              class="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
              @click="goBack"
            >
              <base-icon icon="mdi:arrow-left" :size="20" />
              <span class="text-sm font-medium">{{ $t('tasks.common.goBack') }}</span>
            </button>

            <div class="flex items-center gap-2">
              <!-- Mobile: icon-only buttons -->
              <button
                class="sm:hidden p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                @click="openEditModal"
              >
                <base-icon icon="mdi:pencil" :size="18" />
              </button>
              <button
                class="sm:hidden p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                @click="openCreateModal"
              >
                <base-icon icon="mdi:plus" :size="18" />
              </button>

              <!-- Desktop: icon + label buttons -->
              <button
                class="hidden sm:flex px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors items-center gap-2"
                @click="openEditModal"
              >
                <base-icon icon="mdi:pencil" :size="16" />
                {{ $t('tasks.common.edit') }}
              </button>
              <button
                class="hidden sm:flex px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors items-center gap-2"
                @click="openCreateModal"
              >
                <base-icon icon="mdi:plus" :size="16" />
                {{ $t('tasks.common.create') }}
              </button>
              <button
                class="hidden sm:flex px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors items-center gap-2"
                @click="deleteModal.open()"
              >
                <base-icon icon="mdi:delete" :size="16" />
                {{ $t('tasks.common.delete') }}
              </button>
              <delete-task
                v-model="deleteModal.isOpen.value"
                :task="task"
                path="/tasks"
              />
            </div>
          </div>

          <!-- Title and meta -->
          <div>
            <h1 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-gray-100 tracking-tight mb-3 sm:mb-4">
              {{ task.title }}
            </h1>

            <!-- Desktop meta -->
            <div class="hidden sm:flex items-center gap-3 text-sm flex-wrap">
              <span class="text-gray-600 dark:text-gray-400">{{ $t(`categories.${task?.category?.key}`) }}</span>
              <span class="text-gray-300 dark:text-gray-600">·</span>
              <span class="text-gray-600 dark:text-gray-400">{{ task?.project }}</span>
              <span class="text-gray-300 dark:text-gray-600">·</span>
              <task-single-page-priority :variant="task.priority" />
              <span class="text-gray-300 dark:text-gray-600">·</span>
              <span class="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <base-icon icon="mdi:calendar" :size="16" />
                {{ formatDate(task.deadline) }}
              </span>
            </div>

            <!-- Mobile meta -->
            <div class="sm:hidden space-y-2 text-sm">
              <div class="flex items-center gap-2">
                <span class="text-gray-600 dark:text-gray-400">{{ $t(`categories.${task?.category?.key}`) }}</span>
                <span class="text-gray-300 dark:text-gray-600">·</span>
                <task-single-page-priority :variant="task.priority" />
              </div>
              <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <base-icon icon="mdi:briefcase-outline" :size="16" />
                <span>{{ task?.project }}</span>
                <span class="text-gray-300 dark:text-gray-600">·</span>
                <base-icon icon="mdi:calendar" :size="16" />
                <span>{{ formatDate(task.deadline) }}</span>
              </div>
            </div>
          </div>

          <!-- Subtask progress bar (shown only when subtasks exist) -->
          <div v-if="task.subtasks && task.subtasks.length" class="mt-4 sm:mt-6">
            <task-progress-bar :subtasks="task.subtasks" variant="lg" />
          </div>
        </div>
      </header>

      <!-- Main layout: content (2/3) + sidebar (1/3) -->
      <div class="max-w-8xl mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
          <div class="lg:col-span-2">
            <task-main-content :task="task" />
          </div>
          <div class="lg:col-span-1">
            <task-sidebar :task="task" />
          </div>
        </div>
      </div>

      <!-- Edit / Create modal -->
      <task-modal
        v-model="showTaskModal"
        :task="isCreating ? undefined : task"
        @saved="handleTaskSaved"
      />
    </div>

    <!-- Error state: task not found -->
    <div v-else class="h-screen flex items-center justify-center">
      <div class="text-center">
        <div class="text-6xl mb-4">🔍</div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Task not found</h2>
        <p class="text-gray-500 dark:text-gray-400 mb-6">
          The task you're looking for doesn't exist or has been deleted.
        </p>
        <button
          @click="changePage('tasks')"
          class="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
        >
          ← Go back to tasks
        </button>
      </div>
    </div>

  </div>
</template>
