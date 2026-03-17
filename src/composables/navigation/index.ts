import { useRouter } from 'vue-router'
import { nextTick } from 'vue'

export const useNavigation = () => {
  const router = useRouter()

  // Navigates to a path with optional query parameters
  const changePage = (path: string, query?: Record<string, string>) => {
    if (query) {
      router.push({ path: `/${path}`, query })
    } else {
      router.push(`/${path}`)
    }
  }

  const goBack = () => router.back()

  // Scrolls a referenced element into view
  const scrollToElement = (
    elementRef: { value: HTMLElement | null },
    options?: ScrollIntoViewOptions
  ) => {
    elementRef.value?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
      ...options
    })
  }

  // Scrolls to a DOM element by ID
  const scrollToId = (
    elementId: string,
    options?: ScrollIntoViewOptions
  ) => {
    const element = document.getElementById(elementId)
    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
      ...options
    })
  }

  // Scrolls a container ref to the bottom, waiting for the next DOM tick
  const scrollToBottom = async (
    containerRef: { value: HTMLElement | null },
    smooth = true
  ) => {
    await nextTick()
    if (containerRef.value) {
      containerRef.value.scrollTo({
        top: containerRef.value.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto'
      })
    }
  }

  // Scrolls the page to the top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Scrolls the window to a specific position, 'top', or 'bottom'
  const scrollWindow = (
    position: number | 'top' | 'bottom',
    smooth = true
  ) => {
    const top =
      position === 'top'    ? 0 :
        position === 'bottom' ? document.documentElement.scrollHeight :
          position

    window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
  }

  return {
    changePage,
    goBack,
    scrollToElement,
    scrollToId,
    scrollToBottom,
    scrollToTop,
    scrollWindow
  }
}
