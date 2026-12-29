<script setup lang="ts">
import { useSlots, type PropType } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  size: { type: String as PropType<'sm' | 'md'>, default: 'md' },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const slots = useSlots()

const toggle = () => {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button
    v-if="slots.default"
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    @click="toggle"
    :class="cn(
      'tw:box-border tw:inline-flex tw:max-w-full tw:items-center tw:rounded-lg tw:border tw:font-medium tw:transition-colors tw:select-none tw:cursor-pointer tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60 tw:disabled:pointer-events-none tw:disabled:opacity-50',
      size === 'sm' ? 'tw:h-7 tw:gap-1.5 tw:px-2 tw:text-xs' : 'tw:h-8 tw:gap-2 tw:px-2.5 tw:text-xs',
      modelValue
        ? 'tw:border-brand/40 tw:bg-brand-soft tw:text-brand tw:hover:bg-brand-soft/80'
        : 'tw:border-border tw:bg-background tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground',
      $props.class,
    )"
  >
    <span
      aria-hidden="true"
      :class="cn(
        'tw:relative tw:inline-flex tw:shrink-0 tw:items-center tw:rounded-full tw:transition-colors',
        size === 'sm' ? 'tw:h-3.5 tw:w-6' : 'tw:h-4 tw:w-7',
        modelValue ? 'tw:bg-brand' : 'tw:bg-input',
      )"
    >
      <span
        :class="cn(
          'tw:inline-block tw:rounded-full tw:bg-white tw:shadow-2xs tw:transition-transform',
          size === 'sm' ? 'tw:h-2.5 tw:w-2.5' : 'tw:h-3 tw:w-3',
          modelValue
            ? (size === 'sm' ? 'tw:translate-x-3 tw:rtl:-translate-x-3' : 'tw:translate-x-3.5 tw:rtl:-translate-x-3.5')
            : 'tw:translate-x-0.5 tw:rtl:-translate-x-0.5',
        )"
      />
    </span>
    <span class="tw:min-w-0 tw:truncate tw:tabular-nums">
      <slot />
    </span>
  </button>
  <button
    v-else
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    @click="toggle"
    :class="cn(
      'tw:box-border tw:relative tw:inline-flex tw:shrink-0 tw:items-center tw:rounded-full tw:border-0 tw:p-0 tw:transition-colors tw:cursor-pointer tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60 tw:disabled:pointer-events-none tw:disabled:opacity-50',
      size === 'sm' ? 'tw:h-4 tw:w-7' : 'tw:h-5 tw:w-9',
      modelValue ? 'tw:bg-brand' : 'tw:bg-input',
      $props.class,
    )"
  >
    <span
      aria-hidden="true"
      :class="cn(
        'tw:inline-block tw:rounded-full tw:bg-white tw:shadow-xs tw:transition-transform',
        size === 'sm' ? 'tw:h-3 tw:w-3' : 'tw:h-4 tw:w-4',
        modelValue
          ? (size === 'sm' ? 'tw:translate-x-3.5 tw:rtl:-translate-x-3.5' : 'tw:translate-x-4.5 tw:rtl:-translate-x-4.5')
          : 'tw:translate-x-0.5 tw:rtl:-translate-x-0.5',
      )"
    />
  </button>
</template>
