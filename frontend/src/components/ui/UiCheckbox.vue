<script setup lang="ts">
import { Check } from '@lucide/vue'

const props = withDefaults(defineProps<{
  modelValue?: boolean
  disabled?: boolean
  label?: string
  ariaDescribedby?: string
}>(), {
  modelValue: false,
  disabled: false,
  label: undefined,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const toggle = () => {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <label
    class="tw:inline-flex tw:select-none tw:items-center tw:gap-2 tw:text-sm tw:text-foreground"
    :class="disabled ? 'tw:cursor-not-allowed tw:opacity-50' : 'tw:cursor-pointer'"
  >
    <button
      type="button"
      role="checkbox"
      :aria-describedby="ariaDescribedby"
      :aria-checked="modelValue ? 'true' : 'false'"
      :disabled="disabled"
      class="tw:inline-flex tw:h-4 tw:w-4 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-[4px] tw:border tw:p-0 tw:transition-colors tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring"
      :class="modelValue
        ? 'tw:border-brand tw:bg-brand tw:text-brand-foreground'
        : 'tw:border-border tw:bg-background tw:hover:border-foreground/40'"
      @click="toggle"
    >
      <Check v-if="modelValue" class="tw:h-3 tw:w-3 tw:stroke-[2.5]" aria-hidden="true" />
    </button>
    <span v-if="$slots.default || label" class="tw:leading-snug">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
