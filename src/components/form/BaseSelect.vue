<script setup lang="ts">
interface Props {
  label: string
  select: string,
  options: string[],
  modelValue: string,
}

defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
    <label for="countries" class="block mb-2.5 text-sm font-medium text-heading">{{ label }}</label>
    <select id="countries"
            class="block w-full px-3 py-2.5 bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand shadow-xs placeholder:text-body"
            @change="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
      <option selected>{{ select }}</option>
      <option v-for="(option,index) in options" :key="index" :value="option.toLowerCase()" class="capitalize">{{ option }}</option>

    </select>

</template>
