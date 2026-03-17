<script setup>
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { computed } from 'vue'

const props = defineProps({
  modelValue: String,
  placeholder: {
    type: String,
    default: 'Scrivi qui...'
  },
  textareaSize: {
    type: String,
    default: '250px',
  }

})

const emit = defineEmits(['update:modelValue'])

const toolbar = [
  ['bold', 'italic', 'underline'],
  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
  ['link']
]

const quillOptions = computed(() => ({
  modules: {
    toolbar: toolbar
  },
  placeholder: props.placeholder,
  theme: 'snow'
}))
</script>

<template>
  <QuillEditor
    :content="modelValue"
    @update:content="emit('update:modelValue', $event)"
    :options="quillOptions"
    contentType="html"
    :style="`height: ${textareaSize}`"
  />
</template>

<style>

</style>
