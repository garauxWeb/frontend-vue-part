import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export function useDateFormat() {
  const { locale, t } = useI18n()

  // Maps i18n locale codes to BCP 47 language tags for Intl formatting
  const currentLang = computed(() => {
    switch (locale.value) {
      case 'en': return 'en-US'
      case 'it': return 'it-IT'
      case 'ru': return 'ru-RU'
      default:   return 'en-US'
    }
  })

  function formatDate(dateString: string | null | undefined): string {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString(currentLang.value, {
      day: '2-digit', month: 'long', year: 'numeric'
    })
  }

  function getDateArguments(date: string | null | undefined, arg: string) {
    if (!date) return '-'
    switch (arg) {
      case 'day':   return new Date(date).toLocaleDateString(currentLang.value, { weekday: 'long' })
      case 'month': return new Date(date).toLocaleDateString(currentLang.value, { month: 'short' })
    }
  }

  function getCurrentMonth() {
    return new Date().toLocaleDateString(currentLang.value, { month: 'long' })
  }

  function formatDateTime(dateString: string | null | undefined): string {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString(currentLang.value, {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  }

  function formatTime(deadline: string | null | undefined): string {
    if (!deadline) return ''
    return new Date(deadline).toLocaleTimeString(currentLang.value, {
      hour: '2-digit', minute: '2-digit'
    })
  }

  function getMonth(dateString: string | null | undefined): string {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString(currentLang.value, { month: 'short' })
  }

  // Returns an HTML badge string indicating whether the deadline is expired, today, or upcoming
  function getDeadlineTime(dateString: string | null | undefined): string {
    if (!dateString) return 'no-deadline'

    const now = new Date()
    const deadline = new Date(dateString)

    if (isNaN(deadline.getTime())) return 'invalid-date'

    if (deadline < now) {
      return '<span class="bg-red-500 text-white text-sm py-1 px-5 rounded-md">Expired</span>'
    } else if (deadline.toDateString() === now.toDateString()) {
      return 'today'
    } else {
      return '<span class="bg-green-500 text-white text-sm py-1 px-5 rounded-md">Upcoming</span>'
    }
  }

  // Returns a Tailwind background class based on how many days remain until the deadline
  function getExpiringDeadlLineTime(days: number): string {
    if (days >= 6) return 'bg-green-500'
    if (days >= 5) return 'bg-orange-400'
    if (days <= 5 || days == 0) return 'bg-red-500'
    return 'bg-gray-500'
  }

  // Handles Russian grammatical pluralization for the word "day"
  function getRussianDaysWord(days: number): string {
    const lastDigit = days % 10
    const lastTwoDigits = days % 100

    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'дней'
    if (lastDigit === 1) return 'день'
    if (lastDigit >= 2 && lastDigit <= 4) return 'дня'
    return 'дней'
  }

  // Formats a deadline as a relative human-readable string (e.g. "in 3 days", "expired 2 days ago")
  function formatDeadline(deadline: string | null | undefined): string {
    if (!deadline) return 'N/A'

    const date = new Date(deadline)
    const now = new Date()
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return t('tasks.deadline.today')
    if (diffDays === 1) return t('tasks.deadline.tomorrow')

    if (diffDays < 0) {
      const absDays = Math.abs(diffDays)
      if (locale.value === 'ru') {
        return t('tasks.deadline.expiredDays', { days: absDays, word: getRussianDaysWord(absDays) })
      }
      return t(absDays === 1 ? 'tasks.deadline.expiredDay' : 'tasks.deadline.expiredDays', { days: absDays })
    }

    if (locale.value === 'ru') {
      return t('tasks.deadline.inDays', { days: diffDays, word: getRussianDaysWord(diffDays) })
    }
    return t(diffDays === 1 ? 'tasks.deadline.inDay' : 'tasks.deadline.inDays', { days: diffDays })
  }

  // Formats an already-expired deadline as "expired N days ago"
  function formatExpired(deadline: string | null | undefined): string {
    if (!deadline) return 'N/A'

    const date = new Date(deadline)
    const now = new Date()
    const diffDays = Math.ceil((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (locale.value === 'ru') {
      return t('tasks.deadline.expiredDays', { days: diffDays, word: getRussianDaysWord(diffDays) })
    }
    return t(diffDays === 1 ? 'tasks.deadline.expiredDay' : 'tasks.deadline.expiredDays', { days: diffDays })
  }

  // Formats a deadline for inline display: Today, Tomorrow, weekday name, or short date
  function formatTaskDeadline(deadline: string | null | undefined): string {
    if (!deadline) return ''

    const date = new Date(deadline)
    const now = new Date()
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return t('tasks.deadline.today')
    if (diffDays === 1) return t('tasks.deadline.tomorrow')

    // "Yesterday" translations
    if (diffDays === -1) {
      const yesterdayTranslations: Record<string, string> = {
        en: 'Yesterday', it: 'Ieri', ru: 'Вчера'
      }
      return yesterdayTranslations[locale.value] || 'Yesterday'
    }

    // Next 7 days: show weekday name
    if (diffDays > 1 && diffDays <= 7) {
      return date.toLocaleDateString(currentLang.value, { weekday: 'long' })
    }

    // Expired more than 1 day ago
    if (diffDays < -1) return formatDeadline(deadline)

    // Beyond 7 days: show short date
    return date.toLocaleDateString(currentLang.value, { month: 'short', day: 'numeric' })
  }

  // Returns a Tailwind badge class based on how urgent the deadline is
  function getDeadlineClass(deadline: string | null | undefined): string {
    if (!deadline) return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'

    const date = new Date(deadline)
    const now = new Date()
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays < 0)  return 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200'
    if (diffDays === 0) return 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200'
    if (diffDays === 1) return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
    return 'text-gray-600 dark:text-gray-400'
  }

  // Formats a date for chat message separators (Today, Yesterday, or full localized date)
  function formatChatDateSeparator(dateString: string): string {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    // Normalize to date-only for comparison
    const resetTime = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
    const messageDate = resetTime(date)
    const todayDate = resetTime(today)
    const yesterdayDate = resetTime(yesterday)

    const todayTranslations: Record<string, string> = { en: 'Today', it: 'Oggi', ru: 'Сегодня' }
    const yesterdayTranslations: Record<string, string> = { en: 'Yesterday', it: 'Ieri', ru: 'Вчера' }

    if (messageDate.getTime() === todayDate.getTime()) {
      return todayTranslations[locale.value] || 'Today'
    } else if (messageDate.getTime() === yesterdayDate.getTime()) {
      return yesterdayTranslations[locale.value] || 'Yesterday'
    } else {
      return date.toLocaleDateString(currentLang.value, { day: 'numeric', month: 'long', year: 'numeric' })
    }
  }

  // Returns true if a date separator should be shown between two consecutive chat messages
  function shouldShowChatDateSeparator(currentMessageDate: string, previousMessageDate: string | null): boolean {
    if (!previousMessageDate) return true
    return new Date(currentMessageDate).toDateString() !== new Date(previousMessageDate).toDateString()
  }

  return {
    formatDate,
    formatDateTime,
    formatTime,
    getDeadlineTime,
    getExpiringDeadlLineTime,
    getDateArguments,
    getMonth,
    getCurrentMonth,
    formatDeadline,
    formatExpired,
    formatTaskDeadline,
    getDeadlineClass,
    formatChatDateSeparator,
    shouldShowChatDateSeparator,
    currentLang
  }
}
