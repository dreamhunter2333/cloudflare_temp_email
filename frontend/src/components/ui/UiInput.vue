<script setup lang="ts">
import { computed, ref, useAttrs, useSlots, type PropType } from 'vue'
import { Eye, EyeOff, X } from '@lucide/vue'
import { cn } from '@/lib/utils'
import { useUiLabel } from './useUiLabel'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const getWrapperTestId = (): string | undefined => (
  typeof attrs['data-testid'] === 'string' ? attrs['data-testid'] : undefined
)
const getInputAttrs = (): Record<string, unknown> => {
  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'data-testid' || key === 'class' || key === 'id') continue
    rest[key] = value
  }
  return rest
}
const getResolvedId = (): string | undefined => (
  props.inputId ?? (typeof attrs.id === 'string' ? attrs.id : undefined)
)

const props = defineProps({
  modelValue: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  minlength: { type: Number, default: undefined },
  maxlength: { type: Number, default: undefined },
  showCount: { type: Boolean, default: false },
  showPasswordToggle: { type: Boolean, default: false },
  autocomplete: { type: String, default: undefined },
  clearable: { type: Boolean, default: false },
  clearLabel: { type: String, default: '' },
  size: { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'md' },
  inputId: { type: String, default: undefined },
  showPasswordLabel: { type: String, default: '' },
  hidePasswordLabel: { type: String, default: '' },
  inputClass: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'enter', event: KeyboardEvent): void
}>()

const slots = useSlots()
const uiLabel = useUiLabel()
const inputRef = ref<HTMLInputElement | null>(null)
const isComposing = ref(false)
const passwordVisible = ref(false)
const passwordToggleLabel = computed(() => (
  passwordVisible.value
    ? (props.hidePasswordLabel || uiLabel('hidePassword', 'Hide password'))
    : (props.showPasswordLabel || uiLabel('showPassword', 'Show password'))
))
const resolvedType = computed(() => {
  if (props.type === 'password' && props.showPasswordToggle && passwordVisible.value) {
    return 'text'
  }
  return props.type
})

const onInput = (event: Event) => {
  if (isComposing.value || (event as InputEvent).isComposing) return
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

const onCompositionStart = () => {
  isComposing.value = true
}

const onCompositionEnd = (event: CompositionEvent) => {
  isComposing.value = false
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

const onClear = () => {
  emit('update:modelValue', '')
  inputRef.value?.focus()
}

const onKeyupEnter = (event: KeyboardEvent) => {
  emit('enter', event)
}
</script>

<template>
  <div
    :data-testid="getWrapperTestId()"
    :class="cn(
      'tw:box-border tw:relative tw:flex tw:w-full tw:items-center tw:rounded-lg tw:border tw:border-input tw:bg-background tw:transition-colors tw:focus-within:border-brand tw:focus-within:ring-2 tw:focus-within:ring-ring/30',
      disabled && 'tw:opacity-60 tw:bg-muted/60',
      size === 'lg' ? 'tw:h-11' : size === 'sm' ? 'tw:h-8' : 'tw:h-9',
      $props.class,
    )"
  >
    <span
      v-if="slots.prefix"
      class="tw:inline-flex tw:shrink-0 tw:items-center tw:ps-2.5 tw:text-muted-foreground tw:pointer-events-none"
    >
      <slot name="prefix" />
    </span>
    <input
      ref="inputRef"
      v-bind="getInputAttrs()"
      :id="getResolvedId()"
      :type="resolvedType"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :minlength="minlength"
      :maxlength="maxlength"
      :autocomplete="autocomplete"
      @input="onInput"
      @compositionstart="onCompositionStart"
      @compositionend="onCompositionEnd"
      @keyup.enter="onKeyupEnter"
      :class="cn(
        'tw:box-border tw:h-full tw:w-full tw:min-w-0 tw:border-0 tw:bg-transparent tw:text-foreground tw:placeholder:text-muted-foreground tw:focus:outline-none',
        size === 'sm' ? 'tw:text-xs' : 'tw:text-sm',
        slots.prefix ? 'tw:ps-2 tw:pe-3' : 'tw:px-3',
        disabled && 'tw:cursor-not-allowed',
        inputClass,
      )"
    />
    <button
      v-if="clearable && modelValue && !disabled"
      type="button"
      :aria-label="clearLabel || uiLabel('clear', 'Clear')"
      @click="onClear"
      class="tw:shrink-0 tw:inline-flex tw:h-full tw:items-center tw:justify-center tw:border-0 tw:bg-transparent tw:px-2 tw:text-muted-foreground tw:hover:text-foreground tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60 tw:cursor-pointer"
    >
      <X class="tw:h-3.5 tw:w-3.5" />
    </button>
    <span
      v-if="showCount && maxlength"
      class="tw:shrink-0 tw:pe-2.5 tw:text-xs tw:tabular-nums tw:text-muted-foreground tw:select-none"
    >
      {{ modelValue.length }} / {{ maxlength }}
    </span>
    <button
      v-if="type === 'password' && showPasswordToggle"
      type="button"
      :aria-label="passwordToggleLabel"
      @click="passwordVisible = !passwordVisible"
      class="tw:shrink-0 tw:inline-flex tw:h-full tw:items-center tw:justify-center tw:rounded-e-lg tw:border-0 tw:bg-transparent tw:px-2.5 tw:text-muted-foreground tw:hover:text-foreground tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60 tw:cursor-pointer"
    >
      <EyeOff v-if="passwordVisible" class="tw:h-4 tw:w-4" />
      <Eye v-else class="tw:h-4 tw:w-4" />
    </button>
  </div>
</template>
