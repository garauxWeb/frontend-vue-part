import { ref, computed, type Ref, type ComputedRef } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Task } from '@/types/tasks'

// Tab type
interface Tab {
  id: string
  label: string
}

// Return type
interface UseTaskTabsReturn {
  activeTab: Ref<string>
  tabs: ComputedRef<Tab[]>
  filteredTasks: ComputedRef<Task[]>
  displayLimit: Ref<number>
  hasMoreTasks: ComputedRef<boolean>
  showMore: () => void
  setActiveTab: (tabId: string) => void
}

export function useTaskTabs(tasks: Ref<Task[]> | ComputedRef<Task[]>): UseTaskTabsReturn {
  const { t } = useI18n()
  const activeTab = ref<string>('upcoming')
  const displayLimit = ref<number>(10)

  // Tab definitions
  const tabs = computed<Tab[]>(() => [
    { id: 'upcoming', label: t('tasks.upcoming') || 'Upcoming' },
    { id: 'overdue', label: t('tasks.overdue') || 'Overdue' },
    { id: 'completed', label: t('tasks.common.completed') || 'Completed' }
  ])

  // Filtered Tasks based on active tab
  const filteredTasks = computed<Task[]>(() => {
    const now = new Date()
    let filtered: Task[] = []

    switch (activeTab.value) {
      case 'upcoming':
        filtered = tasks.value.filter((t: Task) =>
          !t.completed &&
          (!t.deadline || new Date(t.deadline) >= now)
        )
        break
      case 'overdue':
        filtered = tasks.value.filter((t: Task) =>
          !t.completed &&
          t.deadline &&
          new Date(t.deadline) < now
        )
        break
      case 'completed':
        filtered = tasks.value.filter((t: Task) => t.completed)
        break
      default:
        filtered = tasks.value
    }

    return filtered.slice(0, displayLimit.value)
  })

  // Show more tasks
  const showMore = (): void => {
    displayLimit.value += 10
  }

  // Check if there are more tasks to show
  const hasMoreTasks = computed<boolean>(() => {
    const now = new Date()
    let totalCount = 0

    switch (activeTab.value) {
      case 'upcoming':
        totalCount = tasks.value.filter((t: Task) =>
          !t.completed &&
          (!t.deadline || new Date(t.deadline) >= now)
        ).length
        break
      case 'overdue':
        totalCount = tasks.value.filter((t: Task) =>
          !t.completed &&
          t.deadline &&
          new Date(t.deadline) < now
        ).length
        break
      case 'completed':
        totalCount = tasks.value.filter((t: Task) => t.completed).length
        break
    }

    return totalCount > displayLimit.value
  })

  // Reset display limit when tab changes
  const setActiveTab = (tabId: string): void => {
    activeTab.value = tabId
    displayLimit.value = 10
  }

  return {
    activeTab,
    tabs,
    filteredTasks,
    displayLimit,
    hasMoreTasks,
    showMore,
    setActiveTab
  }
}
