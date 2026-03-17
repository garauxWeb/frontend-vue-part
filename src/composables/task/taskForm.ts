// composables/task/taskForm.ts

import { ref, computed, onMounted } from 'vue'
import type { TaskFormData, Task } from '@/types/tasks'
import { useTaskStore } from '@/stores/tasks/taskStore'
import { useNavigation } from '@/composables/navigation'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import { useSinglePageTask } from '@/composables/task/singlePageTask.ts'

export function useTaskForm(mode: 'create' | 'edit', initialData?: Task) {
  const taskStore = useTaskStore()
  const loading = ref(false)
  const disableButton = ref(false)
  const errors = ref<Record<string, string>>({})
  const { changePage } = useNavigation()
  const toast = useToast()
  const { t } = useI18n({ useScope: 'global' })
  const { isEditing } = useSinglePageTask()

  const form = ref<TaskFormData>({
    category_id: initialData?.category_id || 0,
    project:     initialData?.project     || null,
    title:       initialData?.title       || '',
    description: initialData?.description || '',
    deadline:    initialData?.deadline    || null,
    priority:    initialData?.priority    || 'low',
  })

  // Fetch categories on mount if not already loaded
  onMounted(async () => {
    if (taskStore.categories.length === 0) {
      await taskStore.fetchCategories()
    }
  })

  // Existing project names for autocomplete suggestions
  const existingProjects = computed(() => taskStore.uniqueProjects)

  // Returns true if the minimum required fields are filled
  const isFormValid = computed(() => {
    return (
      form.value.category_id > 0 &&
      form.value.title.trim().length > 0 &&
      !!form.value.priority
    )
  })

  // Disables the submit button while the form is invalid or a request is in flight
  const isSubmitDisabled = computed(() => {
    return !isFormValid.value || disableButton.value
  })

  async function handleSubmit() {
    if (!form.value.category_id) {
      toast.error(t('categories.errors.required'))
      return
    }

    loading.value = true
    disableButton.value = true

    try {
      if (mode === 'edit' && initialData) {
        if (!initialData.id) throw new Error('Task ID is missing')

        await taskStore.updateTask(initialData.id, form.value)
        await taskStore.fetchTask(initialData.id, 'edit')
        toast.success(t('tasks.common.taskUpdatedSuccessfully'))
      } else {
        const newTask = await taskStore.createTask(form.value)
        toast.success(t('tasks.common.taskCreatedSuccessfully'))
        changePage(`tasks/${newTask.id}`)
      }
    } catch (error) {
      // Use i18n key instead of hardcoded string
      errors.value = { submit: t('tasks.common.taskSaveError') }
      toast.error(t('tasks.common.taskSaveError'))
      throw error
    } finally {
      loading.value = false
      // Re-enable the button after a short delay to prevent double submissions
      setTimeout(() => {
        disableButton.value = false
        if (isEditing) isEditing.value = false
      }, 2000)
    }
  }

  return {
    form,
    loading,
    disableButton,
    isSubmitDisabled,
    errors,
    categories: computed(() => taskStore.categories),
    existingProjects,
    handleSubmit
  }
}
