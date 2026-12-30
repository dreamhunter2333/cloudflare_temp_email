<script setup lang="ts">
import { computed, ref, type Component, type PropType } from 'vue'
import { cn } from '@/lib/utils'

export interface UiTabItem {
  value: string
  label: string
  icon?: Component
  badge?: string | number
  id?: string
  controls?: string
}

const props = defineProps({
  modelValue: { type: String, required: true },
  items: { type: Array as PropType<UiTabItem[]>, required: true },
  variant: { type: String as PropType<'pill' | 'underline'>, default: 'pill' },
  placement: { type: String as PropType<'top' | 'bottom' | 'left' | 'right'>, default: 'top' },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const tabRefs = ref<HTMLButtonElement[]>([])
const isVertical = computed(() => props.placement === 'left' || props.placement === 'right')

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

  if (isVertical.value) {
    if (event.key === 'ArrowDown') nextIndex = (index + 1) % count
    else if (event.key === 'ArrowUp') nextIndex = (index - 1 + count) % count
  } else {
    if (event.key === 'ArrowRight') nextIndex = isRtl ? (index - 1 + count) % count : (index + 1) % count
    else if (event.key === 'ArrowLeft') nextIndex = isRtl ? (index + 1) % count : (index - 1 + count) % count
  }

  if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = count - 1

  if (nextIndex === null) return
  event.preventDefault()
  const targetItem = props.items[nextIndex]
  if (targetItem) {
    emit('update:modelValue', targetItem.value)
    tabRefs.value[nextIndex]?.focus()
  }
}

const containerClass = computed(() => {
  if (props.variant === 'pill') {
    return 'tw:box-border tw:inline-flex tw:w-full tw:items-stretch tw:gap-1 tw:rounded-lg tw:bg-muted tw:p-1'
  }
  if (props.placement === 'left') {
    return 'tw:box-border tw:flex tw:flex-col tw:gap-1 tw:w-44 tw:shrink-0 tw:border-e tw:border-border tw:pe-2'
  }
  if (props.placement === 'right') {
    return 'tw:box-border tw:flex tw:flex-col tw:gap-1 tw:w-44 tw:shrink-0 tw:border-s tw:border-border tw:ps-2'
  }
  if (props.placement === 'bottom') {
    return 'tw:box-border tw:flex tw:w-full tw:items-center tw:gap-1 tw:border-t tw:border-border tw:overflow-x-auto'
  }
  return 'tw:box-border tw:flex tw:w-full tw:items-center tw:gap-1 tw:border-b tw:border-border tw:overflow-x-auto'
})

const tabButtonClass = (active: boolean) => {
  if (props.variant === 'pill') {
    return cn(
      'tw:box-border tw:flex-1 tw:inline-flex tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-md tw:border-0 tw:px-3 tw:py-1.5 tw:text-sm tw:font-medium tw:leading-snug tw:transition-all tw:duration-150 tw:cursor-pointer tw:select-none tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60 tw:wrap-anywhere',
      active
        ? 'tw:bg-card tw:text-foreground tw:shadow-xs'
        : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground',
    )
  }
  if (isVertical.value) {
    const borderSide = props.placement === 'left'
      ? (active ? 'tw:border-e-2 tw:border-brand' : 'tw:border-e-2 tw:border-transparent')
      : (active ? 'tw:border-s-2 tw:border-brand' : 'tw:border-s-2 tw:border-transparent')
    return cn(
      'tw:box-border tw:flex tw:w-full tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border-0 tw:px-3 tw:py-2 tw:text-start tw:text-[13px] tw:font-medium tw:transition-colors tw:duration-150 tw:cursor-pointer tw:select-none tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60',
      borderSide,
      active
        ? 'tw:bg-brand-soft tw:text-brand tw:font-semibold'
        : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent/70 tw:hover:text-foreground',
    )
  }
  const borderEdge = props.placement === 'bottom'
    ? (active ? 'tw:border-t-2 tw:border-brand tw:-mt-px' : 'tw:border-t-2 tw:border-transparent tw:-mt-px')
    : (active ? 'tw:border-b-2 tw:border-brand tw:-mb-px' : 'tw:border-b-2 tw:border-transparent tw:-mb-px')
  return cn(
    'tw:box-border tw:inline-flex tw:shrink-0 tw:items-center tw:justify-center tw:gap-1 tw:sm:gap-1.5 tw:whitespace-nowrap tw:border-0 tw:bg-transparent tw:px-2 tw:sm:px-3.5 tw:py-2 tw:sm:py-2.5 tw:text-xs tw:sm:text-[13px] tw:font-medium tw:transition-colors tw:duration-150 tw:cursor-pointer tw:select-none tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60',
    borderEdge,
    active
      ? 'tw:text-foreground tw:font-semibold'
      : 'tw:text-muted-foreground tw:hover:text-foreground',
  )
}
</script>

<template>
  <div
    role="tablist"
    :aria-orientation="isVertical ? 'vertical' : 'horizontal'"
    :class="cn(containerClass, $props.class)"
  >
    <div v-if="$slots.prefix" class="tw:shrink-0" :class="isVertical ? 'tw:mb-1' : 'tw:me-1'">
      <slot name="prefix" />
    </div>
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
      :class="tabButtonClass(modelValue === item.value)"
    >
      <span class="tw:inline-flex tw:items-center tw:gap-1.5 tw:min-w-0">
        <component
          v-if="item.icon"
          :is="item.icon"
          class="tw:h-3.5 tw:w-3.5 tw:shrink-0"
          :class="modelValue === item.value && variant === 'underline' ? 'tw:text-brand' : 'tw:opacity-80'"
        />
        <span class="tw:truncate">{{ item.label }}</span>
      </span>
      <span
        v-if="item.badge !== undefined && item.badge !== ''"
        class="tw:inline-flex tw:h-4 tw:min-w-4 tw:items-center tw:justify-center tw:rounded-full tw:bg-brand-soft tw:px-1.5 tw:text-[11px] tw:font-semibold tw:text-brand"
      >
        {{ item.badge }}
      </span>
    </button>
    <div v-if="$slots.suffix" class="tw:shrink-0" :class="isVertical ? 'tw:mt-auto tw:pt-2' : 'tw:ms-auto tw:ps-2'">
      <slot name="suffix" />
    </div>
  </div>
</template>
