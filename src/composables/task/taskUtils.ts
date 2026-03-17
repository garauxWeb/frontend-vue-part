import { useI18n } from 'vue-i18n'
import type { Task } from '@/types/tasks'

interface GroupedTasks {
  [key: string]: {
    date: Date
    tasks: Task[]
  }
}

interface SingleTask {
  deadline_status: string
  status_current_task: string
  days_until_deadline: number
}

type Priority = 'low' | 'medium' | 'high'

interface Project {
  task_count: number
  completed_count: number
}

export function useTaskUtils() {
  const { t } = useI18n()

  /**
   * Groups tasks by day based on their deadline.
   * Tasks without a deadline are skipped.
   */
  const groupTasksByDay = (tasks: Task[] | null | undefined): GroupedTasks => {
    if (!tasks || !tasks.length) return {}

    const grouped: GroupedTasks = {}

    tasks.forEach(task => {
      if (!task.deadline) return

      const date = new Date(task.deadline)
      const dayKey: string = date.toISOString().split('T')[0]!

      if (!grouped[dayKey]) {
        grouped[dayKey] = { date, tasks: [] }
      }
      grouped[dayKey].tasks.push(task)
    })

    // Sort by date ascending
    return Object.keys(grouped)
      .sort()
      .reduce((acc: GroupedTasks, key: string) => {
        const group = grouped[key]
        if (group) acc[key] = group
        return acc
      }, {})
  }

  /**
   * Returns the day of the month from a deadline date.
   */
  const getDay = (deadline: string | Date | null | undefined): string | number => {
    if (!deadline) return '-'
    return new Date(deadline).getDate()
  }

  /**
   * Returns true if the deadline falls on today's date.
   */
  const isToday = (deadline: string | Date | null | undefined): boolean => {
    if (!deadline) return false
    const today = new Date()
    const taskDate = new Date(deadline)
    today.setHours(0, 0, 0, 0)
    taskDate.setHours(0, 0, 0, 0)
    return today.getTime() === taskDate.getTime()
  }

  /**
   * Returns true if the deadline is in the past.
   */
  const isPast = (deadline: string | Date | null | undefined): boolean => {
    if (!deadline) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const taskDate = new Date(deadline)
    taskDate.setHours(0, 0, 0, 0)
    return taskDate < today
  }

  /**
   * Returns the Tailwind CSS classes for a priority badge.
   */
  const getPriorityClass = (priority: Priority): string => {
    const classes: Record<Priority, string> = {
      high:   'bg-red-500 dark:bg-red-600',
      medium: 'bg-orange-500 dark:bg-orange-600',
      low:    'bg-green-500 dark:bg-green-600',
    }
    return classes[priority] || classes.low
  }

  /**
   * Returns the Tailwind CSS classes for a task status badge.
   */
  const getStatusClass = (task: SingleTask): string => {
    const classes: Record<string, string> = {
      expired: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200',
      today:   'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200',
      pending: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200',
    }
    return classes[task.status_current_task] || 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-200'
  }

  /**
   * Returns a plain text description by stripping HTML tags.
   * Falls back to a translated "no description" string.
   */
  const getTaskDescription = (description: string | null | undefined): string => {
    if (!description) return t('tasks.common.noDescription')
    return description.replace(/<[^>]*>/g, '').trim() || t('tasks.common.noDescription')
  }

  /**
   * Calculates the completion percentage of a project.
   */
  const getProgressPercentage = (project: Project): number => {
    if (project.task_count === 0) return 0
    return Math.round((project.completed_count / project.task_count) * 100)
  }

  return {
    groupTasksByDay,
    getDay,
    isToday,
    isPast,
    getPriorityClass,
    getStatusClass,
    getTaskDescription,
    getProgressPercentage,
  }
}
