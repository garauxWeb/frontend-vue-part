
import { ref, computed, type Ref } from 'vue'
import type { Task, TaskFormData } from '@/types/tasks'
import { useTaskStore } from '@/stores/tasks/taskStore'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'

export function useTaskModal(task?: Ref<Task | undefined>, defaultProject?: string, defaultCategoryKey?: string) {
  const taskStore = useTaskStore()
  const toast = useToast()
  const { t } = useI18n({ useScope: 'global' })

  const form = ref<TaskFormData>({
    category_id: 0,
    project:     null,
    title:       '',
    description: '',
    deadline:    null,
    priority:    'low'
  })

  const isLoadingCategories = ref(false)
  const isSubmitting = ref(false)
  const errors = ref<Record<string, string>>({})

  const isEditMode = computed(() => !!task?.value?.id)

  // Dynamic modal title based on create vs edit mode
  const modalTitle = computed(() =>
    isEditMode.value ? t('tasks.edit.title') : t('tasks.create.title')
  )

  // Dynamic submit button label based on create vs edit mode
  const submitButtonText = computed(() =>
    isEditMode.value ? t('tasks.edit.submit') : t('tasks.create.submit')
  )

  const categories = computed(() => taskStore.categories)

  // Existing project names for autocomplete suggestions
  const existingProjects = computed(() => taskStore.uniqueProjects)

  const isFormValid = computed(() => {
    return (
      form.value.category_id > 0 &&
      form.value.title.trim().length > 0 &&
      form.value.title.length <= 255 &&
      !!form.value.priority
    )
  })

  async function initializeForm() {
    isLoadingCategories.value = true

    if (taskStore.categories.length === 0) {
      await taskStore.fetchCategories()
    }

    isLoadingCategories.value = false

    if (task?.value) {
      // Edit mode: populate form with the existing task data
      form.value = {
        category_id: task.value.category_id || 0,
        project:     task.value.project     || null,
        title:       task.value.title       || '',
        description: task.value.description || '',
        deadline:    task.value.deadline    || null,
        priority:    task.value.priority    || 'low'
      }
    } else {
      // Create mode: reset form and pre-fill defaults if provided
      resetForm()

      if (defaultCategoryKey) {
        const category = categories.value.find(cat => cat.key === defaultCategoryKey)
        if (category) form.value.category_id = category.id
      }

      if (defaultProject) {
        form.value.project = defaultProject
      }
    }
  }

  async function handleSubmit() {
    errors.value = {}

    if (!isFormValid.value) {
      toast.error(t('tasks.errors.invalidForm'))
      return null
    }

    if (form.value.category_id === 0) {
      errors.value.category_id = t('categories.errors.required')
      toast.error(t('categories.errors.required'))
      return null
    }

    isSubmitting.value = true

    try {
      let result
      if (isEditMode.value && task?.value?.id) {
        result = await taskStore.updateTask(task.value.id, form.value)
        toast.success(t('tasks.common.taskUpdatedSuccessfully'))
      } else {
        result = await taskStore.createTask(form.value)
        toast.success(t('tasks.common.taskCreatedSuccessfully'))
      }

      return result
    } catch (error: any) {
      // Map backend validation errors or fall back to a generic message
      if (error.response?.data?.errors) {
        errors.value = error.response.data.errors
      } else {
        errors.value.submit = t('tasks.common.taskSaveError')
      }
      toast.error(t('tasks.common.taskSaveError'))
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  function resetForm() {
    form.value = {
      category_id: 0,
      project:     null,
      title:       '',
      description: '',
      deadline:    null,
      priority:    'low'
    }
    errors.value = {}
  }

  return {
    form,
    isLoadingCategories,
    isSubmitting,
    categories,
    existingProjects,
    isFormValid,
    errors,
    isEditMode,
    modalTitle,
    submitButtonText,
    initializeForm,
    handleSubmit,
    resetForm
  }
}
