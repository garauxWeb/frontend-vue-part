<script setup>
import { ref, computed, onMounted } from 'vue'
import { useDashboardStore } from '@/stores/dashboard/dashboardStore.js'
import DailyTasksDashboard from '@/components/dashboard/cards/DailyTasksDashboard.vue'
import ExpiringTaskDashboard from '@/components/dashboard/cards/ExpiringTaskDashboard.vue'
import ProgressCompletedTasksDashBoard from '@/components/dashboard/cards/ProgressCompletedTasksDashBoard.vue'
import ExpiredTasksDashBoard from '@/components/dashboard/cards/ExpiredTasksDashBoard.vue'
import CompletedTasksDashboard from '@/components/dashboard/cards/CompletedTasksDashboard.vue'
import CurrentMonthTasksDashboard from '@/components/dashboard/cards/CurrentMonthTasksDashboard.vue'
import PendingTasksDashboard from '@/components/dashboard/cards/PendingTasksDashboard.vue'
import BaseButton from '@/components/ui/button/BaseButton.vue'

import { useNavigation } from '@/composables/navigation/index.js'
import CreateTaskModal from '@/components/tasks/modal/CreateTaskModal.vue'
import SearchTaskModal from '@/components/tasks/search/SearchTaskModal.vue'
import TaskSkeleton from '@/components/skeletons/TaskSkeleton.vue'

const dashboardStore = useDashboardStore()
const { changePage } = useNavigation()

// Modal state
const showSearchModal = ref(false)

const isLoadingPage = computed(() => dashboardStore.loading)

onMounted(async () => {
  await dashboardStore.loadDashboard()
})
</script>

<template>
  <div class="md:p-6 mb-6">
    <div v-if="isLoadingPage" class="max-w-8xl mx-auto">
      <task-skeleton />
    </div>
    <div v-else>
      <div class="mt-[20px] md:[50px]">
        <div class="mb-8">
          <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            <div>
              <h1 class="text-xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">
                {{ $t('tasks.dashboard.overview') }}
              </h1>
            </div>
            <div class="flex gap-3">
              <!-- Bottone Cerca -->
              <BaseButton
                variant="secondary"
                :label="$t('tasks.search.title')"
                icon="mdi:magnify"
                @click="showSearchModal = true"
              />
              <!-- Bottone Crea -->
              <create-task-modal variant="borded"/>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <expiring-task-dashboard
          :tasks="dashboardStore.stats.expiringTasks"
          :tasksLen="dashboardStore.stats.expiringTasksLen"
          :change-page="changePage"
        />
        <expired-tasks-dash-board
          :tasks="dashboardStore.stats.expiredTasks"
          :tasksLen="dashboardStore.stats.expiredTasksLen"
          :change-page="changePage"
        />
        <completed-tasks-dashboard
          :tasks="dashboardStore.stats.completedTasks"
          :tasksLen="dashboardStore.stats.completedTasksLen"
          :change-page="changePage"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <pending-tasks-dashboard
          :tasks="dashboardStore.stats.pendingTasks"
          :tasksLen="dashboardStore.stats.pendingTasksLen"
          :change-page="changePage"
        />
        <daily-tasks-dashboard
          :change-page="changePage"
          :tasks="dashboardStore.stats.tomorrowTasks"
          group="tomorrow"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <daily-tasks-dashboard :change-page="changePage" :tasks="dashboardStore.stats.dailyTasks" />
        <current-month-tasks-dashboard :month-tasks="dashboardStore.stats.monthTasks" />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-1 gap-6 mt-6">
        <progress-completed-tasks-dash-board
          :total-tasks="dashboardStore.stats.totalTasks"
          :completed-tasks="dashboardStore.stats.completedTasksLen"
          :pending-tasks="dashboardStore.stats.pendingTasksLen"
          :expired-tasks="dashboardStore.stats.expiredTasksLen"
        />
      </div>
    </div>
  </div>

  <!-- Search Modal -->
  <SearchTaskModal v-model="showSearchModal" />
</template>
