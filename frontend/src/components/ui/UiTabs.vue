<script setup lang="ts">
import type { PropType } from 'vue'
import { cn } from '@/lib/utils'

export interface UiTabItem {
  value: string
  label: string
}

defineProps({
  modelValue: { type: String, required: true },
  items: { type: Array as PropType<UiTabItem[]>, required: true },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()
</script>

<template>
  <div
    role="tablist"
    :class="cn('tw:box-border tw:inline-flex tw:w-full tw:items-stretch tw:gap-1 tw:rounded-lg tw:bg-muted tw:p-1', $props.class)"
  >
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      role="tab"
      :aria-selected="modelValue === item.value"
      :data-state="modelValue === item.value ? 'active' : 'inactive'"
      @click="emit('update:modelValue', item.value)"
      :class="cn(
        'tw:box-border tw:flex-1 tw:inline-flex tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:px-3 tw:py-1.5 tw:text-sm tw:font-medium tw:leading-snug tw:transition-all tw:duration-150 tw:cursor-pointer tw:select-none tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60 tw:wrap-anywhere',
        modelValue === item.value
          ? 'tw:bg-card tw:text-foreground tw:shadow-xs'
          : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground',
      )"
    >
      {{ item.label }}
    </button>
  </div>
</template>
