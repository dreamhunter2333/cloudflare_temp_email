<script setup lang="ts">
import { ref, type PropType } from 'vue'
import { cn } from '@/lib/utils'

export interface UiTabItem {
  value: string
  label: string
  id?: string
  controls?: string
}

const props = defineProps({
  modelValue: { type: String, required: true },
  items: { type: Array as PropType<UiTabItem[]>, required: true },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const tabRefs = ref<HTMLButtonElement[]>([])

const setTabRef = (el: unknown, index: number) => {
  if (el instanceof HTMLButtonElement) {
    tabRefs.value[index] = el
  }
}

const onKeydown = (event: KeyboardEvent, index: number) => {
  const count = props.items.length
  if (count <= 1) return

  const targetEl = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  const isRtl = typeof window !== 'undefined' && targetEl
    ? window.getComputedStyle(targetEl).direction === 'rtl'
    : typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
  let nextIndex: number | null = null

  if (event.key === 'ArrowRight') {
    nextIndex = isRtl ? (index - 1 + count) % count : (index + 1) % count
  } else if (event.key === 'ArrowLeft') {
    nextIndex = isRtl ? (index + 1) % count : (index - 1 + count) % count
  } else if (event.key === 'Home') {
    nextIndex = 0
  } else if (event.key === 'End') {
    nextIndex = count - 1
  }

  if (nextIndex === null) return
  event.preventDefault()
  const targetItem = props.items[nextIndex]
  if (targetItem) {
    emit('update:modelValue', targetItem.value)
    tabRefs.value[nextIndex]?.focus()
  }
}
</script>

<template>
  <div
    role="tablist"
    :class="cn('tw:box-border tw:inline-flex tw:w-full tw:items-stretch tw:gap-1 tw:rounded-lg tw:bg-muted tw:p-1', $props.class)"
  >
    <button
      v-for="(item, index) in items"
      :key="item.value"
      :id="item.id"
      :ref="(el) => setTabRef(el, index)"
      type="button"
      role="tab"
      :tabindex="modelValue === item.value ? 0 : -1"
      :aria-selected="modelValue === item.value"
      :aria-controls="item.controls"
      :data-state="modelValue === item.value ? 'active' : 'inactive'"
      @click="emit('update:modelValue', item.value)"
      @keydown="onKeydown($event, index)"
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
