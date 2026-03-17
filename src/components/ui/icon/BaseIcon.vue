<!-- src/components/ui/BaseIcon.vue -->
<script setup lang="ts">
import { Icon } from '@iconify/vue'

interface Props {
  icon: string
  size?: string | number
  color?: string
}

withDefaults(defineProps<Props>(), {
  size: 24
})
</script>

<template>
  <Icon
    :icon="icon"
    :width="size"
    :height="size"
    :style="{ color: color }"
  />
</template>
