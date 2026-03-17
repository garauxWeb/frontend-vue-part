import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Task, Subtask, TaskFormData, Category, Project, ProjectDetail, ProjectsByCategory } from '@/types/tasks'
import { taskApi } from '@/api/tasks'
import { subTaskApi } from '@/api/subtasks'
import { categoryApi } from '@/api/categories'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import { useDashboardStore } from '@/stores/dashboard/dashboardStore'
import { useNavigation } from '@/composables/navigation'
import { useRouter } from 'vue-router'

interface TaskFilters {
  search?: string
  category_id?: number
  project?: string
}

export const useTaskStore = defineStore('tasks', () => {

  // ==================== STATE ====================

  const tasks = ref<Task[]>([])
  const task = ref<Task | null>(null)
  const categories = ref<Category[]>([])
  const categoriesLoaded = ref(false)
  const loading = ref(false)
  const isCreatingSubtask = ref(false)
  const isDeleting = ref(false)
  const error = ref<string | null>(null)

  const projects = ref<ProjectsByCategory>({})
  const currentProject = ref<ProjectDetail | null>(null)
  const projectsLoading = ref(false)

  const toast = useToast()
  const { t } = useI18n({ useScope: 'global' })
  const dashboardStore = useDashboardStore()
  const { changePage } = useNavigation()
  const router = useRouter()

  // ==================== GETTERS ====================

  const totalTasks = computed(() => tasks.value.length)

  const completedTasks = computed(() =>
    tasks.value.filter(t => t.completed)
  )

  const expiredTasks = computed(() =>
    tasks.value.filter(t => t.days_until_deadline <= 0 && !t.completed)
  )

  const tasksByCategory = computed(() => (categoryId: number) => {
    return tasks.value.filter(t => t.category_id === categoryId)
  })

  const tasksByProject = computed(() => (project: string) => {
    return tasks.value.filter(t => t.project === project)
  })

  const uniqueProjects = computed(() => {
    const projectNames = tasks.value
      .map(t => t.project)
      .filter((p): p is string => !!p)
    return [...new Set(projectNames)].sort()
  })

  // Groups tasks by project name within a category (ungrouped tasks fall under 'No Project')
  const tasksGroupedByProject = computed(() => (categoryId: number) => {
    const categoryTasks = tasks.value.filter(t => t.category_id === categoryId)
    const grouped: Record<string, Task[]> = {}

    categoryTasks.forEach(task => {
      const projectName = task.project || t('common.noProject')
      if (!grouped[projectName]) grouped[projectName] = []
      grouped[projectName].push(task)
    })

    return grouped
  })

  const allProjectsList = computed(() => {
    const list: Project[] = []
    Object.values(projects.value).forEach(categoryProjects => {
      list.push(...categoryProjects)
    })
    return list
  })

  const totalProjects = computed(() => allProjectsList.value.length)

  const projectsByCategory = computed(() => (categoryKey: string) => {
    return projects.value[categoryKey] || []
  })

  const findProject = computed(() => (categoryKey: string, projectName: string) => {
    const categoryProjects = projects.value[categoryKey] || []
    return categoryProjects.find(p => p.project === projectName)
  })

  // ==================== HELPERS ====================

  // Updates a task in place within an array by ID, returns false if not found
  function updateTaskInArray(arr: Task[], taskId: number, updates: Partial<Task>): boolean {
    const index = arr.findIndex(t => t.id === taskId)
    if (index !== -1) {
      arr[index] = { ...arr[index], ...updates } as Task
      return true
    }
    return false
  }

  // ==================== CATEGORY ACTIONS ====================

  async function fetchCategories() {
    if (categoriesLoaded.value) return

    try {
      loading.value = true
      error.value = null
      categories.value = await categoryApi.getAll()
      categoriesLoaded.value = true
    } catch (err) {
      error.value = 'Failed to load categories'
      console.error(err)
      toast.error(t('categories.errors.fetchFailed'))
    } finally {
      loading.value = false
    }
  }

  // ==================== TASK ACTIONS ====================

  async function fetchTasks(filters: TaskFilters = {}) {
    try {
      loading.value = true
      error.value = null
      tasks.value = await taskApi.getAll({ ...filters })
    } catch (err) {
      error.value = 'Failed to load tasks'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  async function fetchTask(id: string | number) {
    try {
      loading.value = true
      error.value = null
      task.value = await taskApi.getById(id)
    } catch (err) {
      error.value = 'Failed to load task'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  async function createTask(taskData: TaskFormData) {
    try {
      const newTask = await taskApi.create(taskData)
      tasks.value.unshift(newTask)
      changePage(`tasks/${newTask.id}`)
      return newTask
    } catch (err) {
      error.value = 'Failed to create task'
      console.error(err)
      throw err
    } finally {
      await dashboardStore.fetchStats()
    }
  }

  async function updateTask(id: number, taskData: Partial<Task>) {
    try {
      const updated = await taskApi.update(id, taskData)

      // Sync updated task across all reactive references
      updateTaskInArray(tasks.value, id, updated)

      if (task.value?.id === id) {
        task.value = { ...task.value, ...updated }
      }

      if (currentProject.value?.tasks) {
        updateTaskInArray(currentProject.value.tasks, id, updated)
      }

      return updated
    } catch (err) {
      error.value = 'Failed to update task'
      console.error(err)
      throw err
    } finally {
      await dashboardStore.fetchStats()
    }
  }

  async function deleteTask(id: number, path: string) {
    try {
      loading.value = true
      await taskApi.delete(id)

      // Remove task from all reactive references
      tasks.value = tasks.value.filter(t => t.id !== id)

      if (task.value?.id === id) task.value = null

      if (currentProject.value?.tasks) {
        currentProject.value.tasks = currentProject.value.tasks.filter(t => t.id !== id)
      }

      await dashboardStore.fetchStats()
      toast.success(t('tasks.common.taskDeletedSuccessFully'))
      router.push(path)
    } catch (err) {
      error.value = 'Failed to delete task'
      console.error(err)
      toast.error(t('tasks.errors.deleteFailed'))
      throw err
    } finally {
      loading.value = false
    }
  }

  // Deletes multiple tasks in parallel using Promise.all
  async function deleteTasks(ids: number[]) {
    if (ids.length === 0) return

    try {
      loading.value = true
      error.value = null

      await Promise.all(ids.map(id => taskApi.delete(id)))

      tasks.value = tasks.value.filter(t => t.id !== undefined && !ids.includes(t.id))

      if (task.value?.id !== undefined && ids.includes(task.value.id)) {
        task.value = null
      }

      if (currentProject.value?.tasks) {
        currentProject.value.tasks = currentProject.value.tasks.filter(
          t => t.id !== undefined && !ids.includes(t.id)
        )
      }

      await dashboardStore.fetchStats()
      toast.success(t('tasks.common.tasksDeletedSuccessfully', { count: ids.length }))
    } catch (err) {
      error.value = 'Failed to delete tasks'
      console.error(err)
      toast.error(t('tasks.errors.deleteMultipleFailed'))
      throw err
    } finally {
      loading.value = false
    }
  }

  // ==================== SUBTASK ACTIONS ====================

  async function createSubtask(taskId: number, subtaskData: Omit<Subtask, 'id' | 'task_id'>) {
    isCreatingSubtask.value = true
    try {
      const newSubtask = await subTaskApi.create(taskId, subtaskData)

      // Add subtask to the task in both the list and the detail view
      const taskInList = tasks.value.find(t => t.id === taskId)
      if (taskInList) {
        if (!taskInList.subtasks) taskInList.subtasks = []
        taskInList.subtasks.unshift(newSubtask)
      }

      if (task.value?.id === taskId) {
        if (!task.value.subtasks) task.value.subtasks = []
        task.value.subtasks.unshift(newSubtask)
      }

      return newSubtask
    } catch (err) {
      error.value = 'Failed to create subtask'
      console.error(err)
      throw err
    } finally {
      isCreatingSubtask.value = false
    }
  }

  async function updateSubtask(subtaskId: number, subtaskData: Partial<Subtask>) {
    try {
      const updated = await subTaskApi.update(subtaskId, subtaskData)

      // Update subtask in the task list
      for (const t of tasks.value) {
        if (t.subtasks) {
          const index = t.subtasks.findIndex(s => s.id === subtaskId)
          if (index !== -1) {
            t.subtasks[index] = { ...t.subtasks[index], ...updated }
            break
          }
        }
      }

      // Update subtask in the detail view
      if (task.value?.subtasks) {
        const index = task.value.subtasks.findIndex(s => s.id === subtaskId)
        if (index !== -1) {
          task.value.subtasks[index] = { ...task.value.subtasks[index], ...updated }
        }
      }

      return updated
    } catch (err) {
      error.value = 'Failed to update subtask'
      console.error(err)
      throw err
    }
  }

  // Guards against duplicate delete calls with isDeleting flag
  async function deleteSubtask(subtaskId: number) {
    if (isDeleting.value) return

    isDeleting.value = true
    try {
      const response = await subTaskApi.delete(subtaskId)

      if (response.success) {
        if (task.value?.subtasks) {
          task.value.subtasks = task.value.subtasks.filter(s => s.id !== subtaskId)
        }
      }
    } catch (err) {
      error.value = 'Failed to delete subtask'
      console.error(err)
    } finally {
      isDeleting.value = false
    }
  }

  // ==================== PROJECT ACTIONS ====================

  async function fetchAllProjects() {
    try {
      projectsLoading.value = true
      error.value = null
      projects.value = await taskApi.getAllProjects()
    } catch (err) {
      error.value = 'Failed to load projects'
      console.error(err)
      toast.error(t('projects.errors.fetchFailed'))
    } finally {
      projectsLoading.value = false
    }
  }

  async function fetchProjectTasks(categoryKey: string, projectName: string) {
    try {
      projectsLoading.value = true
      error.value = null
      currentProject.value = await taskApi.getProjectTasks(categoryKey, projectName)
    } catch (err) {
      error.value = 'Failed to load project'
      console.error(err)
      toast.error(t('projects.errors.fetchProjectFailed'))
    } finally {
      projectsLoading.value = false
    }
  }

  function clearCurrentProject() {
    currentProject.value = null
  }

  return {
    // State
    tasks,
    task,
    categories,
    loading,
    isCreatingSubtask,
    isDeleting,
    error,
    projects,
    currentProject,
    projectsLoading,
    // Getters
    totalTasks,
    completedTasks,
    expiredTasks,
    tasksByCategory,
    tasksByProject,
    uniqueProjects,
    tasksGroupedByProject,
    allProjectsList,
    totalProjects,
    projectsByCategory,
    findProject,
    // Actions
    fetchCategories,
    fetchTasks,
    fetchTask,
    createTask,
    updateTask,
    deleteTask,
    deleteTasks,
    createSubtask,
    updateSubtask,
    deleteSubtask,
    fetchAllProjects,
    fetchProjectTasks,
    clearCurrentProject,
  }
})
