<script setup>
import Editor from '@tinymce/tinymce-vue'
import { ref } from 'vue'

const props = defineProps(['modelValue'])
const emit = defineEmits(['update:modelValue'])

const content = ref(props.modelValue || '')

const handleUpdate = (value) => {
  content.value = value
  emit('update:modelValue', value)
}

const init = {
  height: 300,
  menubar: false,
  plugins: [
    'lists', 'link', 'autolink', 'charmap',
    'searchreplace', 'wordcount'
  ],
  toolbar: 'undo redo | bold italic underline | bullist numlist | link',
  content_style: 'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 14px }',
  branding: false,
  statusbar: false
}
</script>

<template>
  <Editor
    api-key="95qt8qp1rj0wbo3v71ixt32y9ovbluvnudcffa021ykruqaj"
    :init="init"
    :model-value="content"
    @update:model-value="handleUpdate"
  />
</template>
