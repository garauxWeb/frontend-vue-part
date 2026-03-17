import { ref, readonly } from 'vue'

const isOpen = ref(true)
const isMobileOpen = ref(false)

export function useSidebar() {
  const toggle = () => {
    isOpen.value = !isOpen.value
  }

  const toggleMobile = () => {
    isMobileOpen.value = !isMobileOpen.value
  }

  const closeMobile = () => {
    isMobileOpen.value = false
  }

  const open = () => {
    isOpen.value = true
  }

  const close = () => {
    isOpen.value = false
  }

  return {
    isOpen: readonly(isOpen),
    isMobileOpen: readonly(isMobileOpen),
    toggle,
    toggleMobile,
    closeMobile,
    open,
    close
  }
}
