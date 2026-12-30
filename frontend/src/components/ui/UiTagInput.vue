<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from '@lucide/vue'

export interface UiTagOption {
  label: string
  value: string
}

const props = withDefaults(defineProps<{
  modelValue?: string[]
  options?: UiTagOption[]
  allowCreate?: boolean
  disabled?: boolean
  placeholder?: string
}>(), {
  modelValue: () => [],
  options: () => [],
  allowCreate: true,
  disabled: false,
  placeholder: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
}>()

const inputVal = ref('')
const focused = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)
let blurTimer: ReturnType<typeof setTimeout> | null = null

const selectedSet = computed(() => new Set(props.modelValue))

const filteredOptions = computed(() => {
  const q = inputVal.value.trim().toLowerCase()
  return props.options.filter(opt => {
    if (selectedSet.value.has(opt.value)) return false
    if (!q) return true
    return opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q)
  })
})

const labelFor = (val: string) => props.options.find(o => o.value === val)?.label ?? val

const addTag = (raw: string) => {
  if (props.disabled) return
  const val = raw.trim()
  if (!val) return
  if (!props.allowCreate && !props.options.some(o => o.value === val)) return
  if (!selectedSet.value.has(val)) {
    emit('update:modelValue', [...props.modelValue, val])
  }
  inputVal.value = ''
}

const removeTag = (val: string) => {
  if (props.disabled) return
  emit('update:modelValue', props.modelValue.filter(item => item !== val))
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.isComposing) return
  if (e.key === 'Enter') {
    if (inputVal.value.trim()) {
      e.preventDefault()
      addTag(inputVal.value)
    }
  } else if (e.key === 'Backspace' && !inputVal.value && props.modelValue.length > 0) {
    removeTag(props.modelValue[props.modelValue.length - 1])
  }
}

const onFocus = () => {
  if (blurTimer) {
    clearTimeout(blurTimer)
    blurTimer = null
  }
  focused.value = true
}

const onBlur = () => {
  if (props.allowCreate && inputVal.value.trim()) {
    addTag(inputVal.value)
  }
  blurTimer = setTimeout(() => {
    focused.value = false
    blurTimer = null
  }, 120)
}
</script>

<template>
  <div class="tw:relative tw:w-full">
    <div
      class="tw:box-border tw:flex tw:min-h-9 tw:w-full tw:cursor-text tw:flex-wrap tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-2.5 tw:py-1.5 tw:text-sm tw:transition-colors tw:focus-within:border-ring"
      :class="disabled ? 'tw:cursor-not-allowed tw:opacity-60' : ''"
      @click="inputEl?.focus()"
    >
      <span
        v-for="tag in modelValue"
        :key="tag"
        class="tw:inline-flex tw:max-w-full tw:items-center tw:gap-1 tw:rounded-md tw:bg-secondary tw:px-2 tw:py-0.5 tw:text-xs tw:font-medium tw:text-secondary-foreground"
      >
        <span class="tw:truncate">{{ labelFor(tag) }}</span>
        <button
          v-if="!disabled"
          type="button"
          aria-label="close"
          class="tw:inline-flex tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-sm tw:border-0 tw:bg-transparent tw:p-0 tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground"
          @click.stop="removeTag(tag)"
        >
          <X class="tw:h-3 tw:w-3" />
        </button>
      </span>
      <input
        ref="inputEl"
        v-model="inputVal"
        type="text"
        :disabled="disabled"
        :placeholder="modelValue.length === 0 ? placeholder : ''"
        class="tw:min-w-[90px] tw:flex-1 tw:border-0 tw:bg-transparent tw:py-0.5 tw:text-xs tw:text-foreground tw:outline-none tw:placeholder:text-muted-foreground tw:disabled:cursor-not-allowed"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeydown"
      />
    </div>
    <div
      v-if="focused && filteredOptions.length > 0 && !disabled"
      class="tw:absolute tw:start-0 tw:top-full tw:z-30 tw:mt-1 tw:max-h-48 tw:w-full tw:overflow-y-auto tw:rounded-lg tw:border tw:border-border tw:bg-popover tw:p-1 tw:shadow-md"
    >
      <button
        v-for="opt in filteredOptions"
        :key="opt.value"
        type="button"
        class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:rounded-md tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-1.5 tw:text-start tw:text-xs tw:text-popover-foreground tw:transition-colors tw:hover:bg-accent"
        @mousedown.left.prevent="addTag(opt.value)"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>
