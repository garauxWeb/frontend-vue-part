<script setup lang="ts">
import { computed, watch, onMounted, onUnmounted } from 'vue'
import BaseIcon from '@/components/ui/icon/BaseIcon.vue'

interface Props {
  modelValue: boolean
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  showClose?: boolean
  closeOnBackdrop?: boolean
  closeOnEsc?: boolean
  persistent?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  showClose: true,
  closeOnBackdrop: true,
  closeOnEsc: true,
  persistent: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'close': []
  'open': []
}>()

// Maps size prop to the corresponding Tailwind max-width class
const sizeClasses = computed(() => {
  const sizes = {
    sm:   'max-w-md',
    md:   'max-w-2xl',
    lg:   'max-w-4xl',
    xl:   'max-w-6xl',
    full: 'max-w-full mx-4'
  }
  return sizes[props.size]
})

// Closes the modal unless it is marked as persistent
function close() {
  if (!props.persistent) {
    emit('update:modelValue', false)
    emit('close')
  }
}

// Closes the modal when clicking the backdrop (if enabled)
function handleBackdropClick() {
  if (props.closeOnBackdrop) close()
}

// Closes the modal on Escape key press (if enabled)
function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.closeOnEsc && props.modelValue) {
    close()
  }
}

// Lock body scroll while the modal is open
watch(() => props.modelValue, (isOpen) => {
  document.body.style.overflow = isOpen ? 'hidden' : ''
  if (isOpen) emit('open')
})

// Register and clean up the global keyboard listener
onMounted(() => document.addEventListener('keydown', handleEscape))
onUnmounted(() => {
  document.removeEventListener('keydown', handleEscape)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4"
        @click.self="handleBackdropClick"
      >
        <!-- Modal container with enter/leave animation -->
        <Transition
          enter-active-class="transition-all duration-300"
          enter-from-class="opacity-0 scale-95 translate-y-4"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition-all duration-200"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 translate-y-4"
        >
          <div
            v-if="modelValue"
            :class="[
              'bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full overflow-hidden flex flex-col max-h-[90vh]',
              sizeClasses
            ]"
            @click.stop
          >
            <!-- Header -->
            <div
              v-if="title || $slots.header || showClose"
              class="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700"
            >
              <slot name="header">
                <h2 class="text-xl font-semibold text-gray-900 dark:text-gray-100">{{ title }}</h2>
              </slot>
              <button
                v-if="showClose"
                @click="close"
                class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                aria-label="Close modal"
              >
                <base-icon icon="mdi:close" size="20" class="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <!-- Body -->
            <div class="flex-1 overflow-y-auto px-6 py-4">
              <slot />
            </div>

            <!-- Footer (optional slot, receives close function) -->
            <div
              v-if="$slots.footer"
              class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
            >
              <slot name="footer" :close="close" />
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
