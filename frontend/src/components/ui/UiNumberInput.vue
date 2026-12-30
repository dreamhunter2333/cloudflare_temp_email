<script setup lang="ts">
import { computed } from 'vue'
import { Minus, Plus } from '@lucide/vue'

const props = withDefaults(defineProps<{
  modelValue?: number | null
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  placeholder?: string
  size?: 'sm' | 'md'
  ariaLabel?: string
  showButtons?: boolean
}>(), {
  modelValue: null,
  min: undefined,
  max: undefined,
  step: 1,
  disabled: false,
  placeholder: '',
  size: 'md',
  ariaLabel: undefined,
  showButtons: true,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | null): void
}>()

const clamp = (val: number): number => {
  let next = val
  if (props.min !== undefined && next < props.min) next = props.min
  if (props.max !== undefined && next > props.max) next = props.max
  return next
}

const displayValue = computed(() => (props.modelValue === null || props.modelValue === undefined ? '' : String(props.modelValue)))

const onInput = (event: Event) => {
  const raw = (event.target as HTMLInputElement).value.trim()
  if (raw === '') {
    emit('update:modelValue', null)
    return
  }
  const parsed = Number(raw)
  if (Number.isFinite(parsed)) {
    emit('update:modelValue', parsed)
  }
}

const onBlur = () => {
  if (props.modelValue !== null && props.modelValue !== undefined && Number.isFinite(props.modelValue)) {
    const clamped = clamp(props.modelValue)
    if (clamped !== props.modelValue) {
      emit('update:modelValue', clamped)
    }
  }
}

const adjust = (delta: number) => {
  if (props.disabled) return
  const base = typeof props.modelValue === 'number' && Number.isFinite(props.modelValue)
    ? props.modelValue
    : (props.min ?? 0)
  emit('update:modelValue', clamp(base + delta))
}

const canDecrement = computed(() => !props.disabled && (props.min === undefined || (props.modelValue ?? props.min) > props.min))
const canIncrement = computed(() => !props.disabled && (props.max === undefined || (props.modelValue ?? 0) < props.max))
const heightClass = computed(() => (props.size === 'sm' ? 'tw:h-8' : 'tw:h-9'))
</script>

<template>
  <div
    class="tw:box-border tw:inline-flex tw:w-full tw:items-center tw:overflow-hidden tw:rounded-lg tw:border tw:border-border tw:bg-background tw:transition-colors tw:focus-within:border-ring"
    :class="[heightClass, disabled ? 'tw:opacity-60' : '']"
  >
    <input
      type="number"
      :value="displayValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      class="ui-number-input tw:h-full tw:min-w-0 tw:flex-1 tw:border-0 tw:bg-transparent tw:px-3 tw:text-sm tw:text-foreground tw:tabular-nums tw:outline-none tw:placeholder:text-muted-foreground tw:disabled:cursor-not-allowed"
      @input="onInput"
      @blur="onBlur"
    />
    <div v-if="showButtons" class="tw:flex tw:h-full tw:shrink-0 tw:items-center tw:border-s tw:border-border">
      <button
        type="button"
        tabindex="-1"
        :disabled="!canDecrement"
        aria-label="Decrease"
        class="tw:inline-flex tw:h-full tw:w-7 tw:cursor-pointer tw:items-center tw:justify-center tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground tw:disabled:cursor-not-allowed tw:disabled:opacity-40"
        @click="adjust(-step)"
      >
        <Minus class="tw:h-3.5 tw:w-3.5" />
      </button>
      <button
        type="button"
        tabindex="-1"
        :disabled="!canIncrement"
        aria-label="Increase"
        class="tw:inline-flex tw:h-full tw:w-7 tw:cursor-pointer tw:items-center tw:justify-center tw:border-0 tw:border-s tw:border-border tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground tw:disabled:cursor-not-allowed tw:disabled:opacity-40"
        @click="adjust(step)"
      >
        <Plus class="tw:h-3.5 tw:w-3.5" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.ui-number-input::-webkit-inner-spin-button,
.ui-number-input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.ui-number-input {
  -moz-appearance: textfield;
}
</style>
