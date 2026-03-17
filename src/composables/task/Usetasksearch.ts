import { ref } from 'vue'

const hasSearched = ref<boolean>(false)

export function useTaskSearch() {
  function setSearched(value: boolean): void {
    hasSearched.value = value
  }

  return {
    hasSearched,
    setSearched,
  }
}
