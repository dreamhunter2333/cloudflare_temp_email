<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, type Component } from 'vue'
import { Check, ChevronDown } from '@lucide/vue'
import { cn } from '@/lib/utils'

export interface UiSelectOption {
  label: string
  value: string | number
  icon?: Component
  disabled?: boolean
}

const props = withDefaults(defineProps<{
  modelValue?: string | number | null
  options: UiSelectOption[]
  triggerIcon?: Component
  flip?: boolean
  placeholder?: string
  disabled?: boolean
  size?: 'sm' | 'md'
  ariaLabel?: string
  ariaLabelledby?: string
  class?: string
}>(), {
  modelValue: '',
  placeholder: '',
  disabled: false,
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const open = ref(false)
const alignEnd = ref(false)
const openAbove = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const listboxRef = ref<HTMLElement | null>(null)
const listboxId = `${useId()}-listbox`
const activeIndex = ref(-1)

const getOptionId = (idx: number) => `${listboxId}-option-${idx}`

const activeDescendantId = computed(() =>
  open.value && activeIndex.value >= 0 ? getOptionId(activeIndex.value) : undefined
)

const scrollActiveOptionIntoView = () => {
  if (!open.value || activeIndex.value < 0) return
  nextTick(() => {
    const el = listboxRef.value?.querySelector<HTMLElement>(`[id="${getOptionId(activeIndex.value)}"]`)
    el?.scrollIntoView?.({ block: 'nearest' })
  })
}

const selectedOption = computed(() =>
  props.options.find((opt) => opt.value === props.modelValue)
)

const displayLabel = computed(() => selectedOption.value?.label || props.placeholder || '')

const enabledIndices = computed(() =>
  props.options.reduce<number[]>((acc, opt, idx) => {
    if (!opt.disabled) acc.push(idx)
    return acc
  }, [])
)

const openMenu = () => {
  if (props.disabled) return
  open.value = true
  const currentIdx = props.options.findIndex((opt) => opt.value === props.modelValue && !opt.disabled)
  activeIndex.value = currentIdx >= 0 ? currentIdx : (enabledIndices.value[0] ?? -1)
  nextTick(() => {
    if (rootRef.value && listboxRef.value && typeof window !== 'undefined') {
      const rect = rootRef.value.getBoundingClientRect()
      const menu = listboxRef.value.getBoundingClientRect()
      const menuWidth = menu.width || Math.max(rect.width, 240)
      const below = window.innerHeight - rect.bottom
      openAbove.value = props.flip && below < menu.height + 6 && rect.top > below
      const isRtl = window.getComputedStyle(rootRef.value).direction === 'rtl'
      alignEnd.value = isRtl
        ? rect.right - menuWidth < 12
        : rect.left + menuWidth > window.innerWidth - 12
    }
    scrollActiveOptionIntoView()
  })
}

const closeMenu = (restoreFocus = false) => {
  open.value = false
  activeIndex.value = -1
  if (restoreFocus) {
    nextTick(() => triggerRef.value?.focus())
  }
}

const toggleMenu = () => {
  if (open.value) closeMenu()
  else openMenu()
}

const selectOption = (opt: UiSelectOption) => {
  if (opt.disabled) return
  emit('update:modelValue', opt.value)
  closeMenu(true)
}

const moveActive = (delta: 1 | -1) => {
  const list = enabledIndices.value
  if (list.length === 0) return
  const pos = list.indexOf(activeIndex.value)
  if (pos === -1) {
    activeIndex.value = delta === 1 ? list[0] : list[list.length - 1]
  } else {
    activeIndex.value = list[(pos + delta + list.length) % list.length]
  }
  scrollActiveOptionIntoView()
}

const onTriggerKeydown = (e: KeyboardEvent) => {
  if (props.disabled) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (!open.value) openMenu()
    else moveActive(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (!open.value) openMenu()
    else moveActive(-1)
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (!open.value) {
      openMenu()
    } else if (activeIndex.value >= 0 && props.options[activeIndex.value]) {
      selectOption(props.options[activeIndex.value])
    }
  } else if (e.key === 'Escape' && open.value) {
    e.preventDefault()
    closeMenu(true)
  } else if (e.key === 'Tab' && open.value) {
    closeMenu(false)
  }
}

const onDocumentClick = (e: MouseEvent) => {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    closeMenu(false)
  }
}

onMounted(() => {
  document.addEventListener('mousedown', onDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentClick)
})
</script>

<template>
  <div ref="rootRef" :class="cn('tw:relative tw:w-full', props.class)">
    <button
      ref="triggerRef"
      type="button"
      role="combobox"
      :aria-expanded="open"
      :aria-controls="listboxId"
      :aria-activedescendant="activeDescendantId"
      aria-haspopup="listbox"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :disabled="disabled"
      :class="cn(
        'tw:box-border tw:flex tw:w-full tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border tw:border-input tw:bg-background tw:text-start tw:text-foreground tw:transition-colors tw:cursor-pointer',
        'tw:hover:border-foreground/30 tw:focus-visible:outline-none tw:focus-visible:border-brand tw:focus-visible:ring-2 tw:focus-visible:ring-ring/30',
        'tw:disabled:cursor-not-allowed tw:disabled:opacity-50',
        size === 'sm' ? 'tw:h-8 tw:px-2.5 tw:text-xs' : 'tw:h-9 tw:px-3 tw:text-sm',
        open ? 'tw:border-brand tw:ring-2 tw:ring-ring/30' : ''
      )"
      @click="toggleMenu"
      @keydown="onTriggerKeydown"
    >
      <component v-if="triggerIcon || selectedOption?.icon" :is="triggerIcon || selectedOption?.icon" class="tw:size-3.5 tw:shrink-0 tw:text-brand" />
      <span
        class="tw:min-w-0 tw:flex-1 tw:truncate"
        :class="selectedOption ? 'tw:text-foreground' : 'tw:text-muted-foreground'"
      >
        {{ displayLabel }}
      </span>
      <ChevronDown
        class="tw:h-4 tw:w-4 tw:shrink-0 tw:text-muted-foreground tw:transition-transform tw:duration-150"
        :class="open ? 'tw:rotate-180' : ''"
      />
    </button>

    <div
      v-if="open"
      ref="listboxRef"
      :id="listboxId"
      role="listbox"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :class="cn(
        'tw:box-border tw:absolute tw:z-50 tw:max-h-60 tw:min-w-full tw:w-max tw:max-w-[min(320px,calc(100vw-24px))] tw:overflow-y-auto tw:rounded-xl tw:border tw:border-border tw:bg-popover tw:p-1 tw:text-popover-foreground tw:shadow-lg',
        openAbove ? 'tw:bottom-full tw:mb-1.5' : 'tw:mt-1.5',
        alignEnd ? 'tw:end-0' : 'tw:start-0'
      )"
    >
      <button
        v-for="(opt, idx) in options"
        :id="getOptionId(idx)"
        :key="String(opt.value)"
        type="button"
        role="option"
        :aria-selected="opt.value === modelValue"
        :disabled="opt.disabled"
        :class="cn(
          'tw:box-border tw:flex tw:w-full tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border-0 tw:px-2.5 tw:py-2 tw:text-start tw:text-sm tw:transition-colors tw:cursor-pointer',
          'tw:disabled:cursor-not-allowed tw:disabled:opacity-45',
          opt.value === modelValue
            ? 'tw:bg-brand-soft tw:font-medium tw:text-brand'
            : idx === activeIndex
              ? 'tw:bg-accent tw:text-accent-foreground'
              : 'tw:bg-transparent tw:text-popover-foreground tw:hover:bg-accent tw:hover:text-accent-foreground'
        )"
        @click="selectOption(opt)"
        @mouseenter="!opt.disabled && (activeIndex = idx)"
      >
        <component v-if="opt.icon" :is="opt.icon" class="tw:size-3.5 tw:shrink-0" />
        <span class="tw:truncate tw:flex-1">{{ opt.label }}</span>
        <Check v-if="opt.value === modelValue" class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-brand" />
      </button>
    </div>
  </div>
</template>
