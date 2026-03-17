import { ref } from 'vue'

export function useSinglePageTask() {

  const isEditing = ref<boolean>(false)

  const editMode = () => {
      isEditing.value = !isEditing.value
    }

  function deleteTask() {
    alert('delete')
  }

  return {
    isEditing,
    editMode,
    deleteTask
  }
}
