import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export function useTaskProgress(totalTasks, completedTasks) {
  const { t } = useI18n()

  // Calculates the completion percentage (0–100)
  const progressPercentage = computed(() => {
    if (totalTasks.value === 0) return 0
    return Math.round((completedTasks.value / totalTasks.value) * 100)
  })

  // Returns a HEX color based on the current progress percentage
  const progressColor = computed(() => {
    const percentage = progressPercentage.value
    if (percentage >= 75) return '#10b981' // green-500
    if (percentage >= 50) return '#3b82f6' // blue-500
    if (percentage >= 25) return '#f59e0b' // yellow-500
    return '#f97316'                       // orange-500
  })

  // Returns a Tailwind background class based on progress percentage
  const progressBgColor = computed(() => {
    const percentage = progressPercentage.value
    if (percentage >= 75) return 'bg-green-500'
    if (percentage >= 50) return 'bg-blue-500'
    if (percentage >= 25) return 'bg-yellow-500'
    return 'bg-orange-500'
  })

  // Returns a Tailwind text color class based on progress percentage
  const progressTextColor = computed(() => {
    const percentage = progressPercentage.value
    if (percentage >= 75) return 'text-green-600'
    if (percentage >= 50) return 'text-blue-600'
    if (percentage >= 25) return 'text-yellow-600'
    return 'text-orange-600'
  })

  // Returns a Tailwind border color class based on progress percentage
  const progressBorderColor = computed(() => {
    const percentage = progressPercentage.value
    if (percentage >= 75) return 'border-green-200'
    if (percentage >= 50) return 'border-blue-200'
    if (percentage >= 25) return 'border-yellow-200'
    return 'border-orange-200'
  })

  // Returns a gradient background class for the motivational message container
  const motivationalBgColor = computed(() => {
    const percentage = progressPercentage.value
    if (percentage >= 75) return 'bg-gradient-to-r from-green-50 to-emerald-50'
    if (percentage >= 50) return 'bg-gradient-to-r from-blue-50 to-cyan-50'
    return 'bg-gradient-to-r from-yellow-50 to-orange-50'
  })

  // Returns a localized motivational message based on progress
  const motivationalMessage = computed(() => {
    const percentage = progressPercentage.value
    if (percentage === 100) return t('tasks.dashboard.allCompleted')
    if (percentage >= 75)   return t('tasks.dashboard.almostDone')
    if (percentage >= 50)   return t('tasks.dashboard.halfwayThere')
    if (percentage >= 25)   return t('tasks.dashboard.goodStart')
    return t('tasks.dashboard.keepGoing')
  })

  // Returns an icon name based on progress percentage
  const motivationalIcon = computed(() => {
    const percentage = progressPercentage.value
    if (percentage === 100) return 'mdi:trophy'
    if (percentage >= 75)   return 'mdi:thumb-up'
    if (percentage >= 50)   return 'mdi:rocket'
    return 'mdi:flag'
  })

  // Returns a semantic status label for the current progress level
  const progressStatus = computed(() => {
    const percentage = progressPercentage.value
    if (percentage === 100) return 'completed'
    if (percentage >= 75)   return 'excellent'
    if (percentage >= 50)   return 'good'
    if (percentage >= 25)   return 'fair'
    return 'low'
  })

  return {
    progressPercentage,
    progressColor,
    progressBgColor,
    progressTextColor,
    progressBorderColor,
    motivationalBgColor,
    motivationalMessage,
    motivationalIcon,
    progressStatus
  }
}
