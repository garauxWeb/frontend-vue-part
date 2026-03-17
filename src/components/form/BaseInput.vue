<script setup lang="ts">
interface Props {
  type: string
  label: string
  placeholder: string
  modelValue?: string
}

defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <div>
    <label class="block mb-2.5 text-sm font-medium text-heading dark:text-gray-200">
      {{ label }}
    </label>
    <input
      :type="type"
      :value="modelValue"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      class="bg-neutral-secondary-medium dark:bg-gray-800 border border-default-medium dark:border-gray-600 text-heading dark:text-gray-100 text-sm rounded-base focus:ring-brand dark:focus:ring-blue-500 focus:border-brand dark:focus:border-blue-500 block w-full px-3 py-2.5 shadow-xs placeholder:text-body dark:placeholder:text-gray-500 transition-colors"
      :placeholder="placeholder"
      required
    />
  </div>
</template>
