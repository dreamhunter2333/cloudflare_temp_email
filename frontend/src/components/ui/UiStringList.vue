<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Check, Pencil, Plus, Trash2, X } from '@lucide/vue'

export interface UiStringListOption {
  label: string
  value: string
}

const props = withDefaults(defineProps<{
  modelValue?: string[]
  options?: UiStringListOption[]
  allowCreate?: boolean
  placeholder?: string
  addLabel?: string
  emptyText?: string
  disabled?: boolean
}>(), {
  modelValue: () => [],
  options: () => [],
  allowCreate: true,
  placeholder: '',
  addLabel: '',
  emptyText: '',
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
}>()

const adding = ref(false)
const draftVal = ref('')
const focused = ref(false)
const addInputRef = ref<HTMLInputElement | null>(null)

const editingIndex = ref<number | null>(null)
const editingOriginal = ref<string | null>(null)
const editingVal = ref('')
const editInputRef = ref<HTMLInputElement | HTMLInputElement[] | null>(null)
const isComposing = ref(false)

let blurTimer: ReturnType<typeof setTimeout> | null = null

onBeforeUnmount(() => {
  if (blurTimer) {
    clearTimeout(blurTimer)
    blurTimer = null
  }
})

const items = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []))
const selectedSet = computed(() => new Set(items.value))

const filteredOptions = computed(() => {
  const q = draftVal.value.trim().toLowerCase()
  return props.options.filter(
    opt => !selectedSet.value.has(opt.value) && (!q || opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q)),
  )
})

const startAdd = async () => {
  if (props.disabled) return
  cancelEdit()
  adding.value = true
  draftVal.value = ''
  await nextTick()
  addInputRef.value?.focus()
}

const cancelAdd = () => {
  adding.value = false
  draftVal.value = ''
  focused.value = false
}

const addItem = (raw: string = draftVal.value, keepOpen = false) => {
  if (props.disabled) return
  const val = raw.trim()
  if (!val) {
    if (!keepOpen) cancelAdd()
    return
  }
  if (!props.allowCreate && !props.options.some(o => o.value === val)) return
  if (!selectedSet.value.has(val)) {
    emit('update:modelValue', [...items.value, val])
  }
  draftVal.value = ''
  if (!keepOpen) {
    adding.value = false
    focused.value = false
  }
}

const removeItem = (index: number) => {
  if (props.disabled) return
  if (editingIndex.value === index) cancelEdit()
  else if (editingIndex.value !== null && editingIndex.value > index) editingIndex.value -= 1
  emit('update:modelValue', items.value.filter((_, i) => i !== index))
}

const startEdit = async (index: number) => {
  if (props.disabled || !props.allowCreate) return
  cancelAdd()
  editingIndex.value = index
  editingOriginal.value = items.value[index] ?? null
  editingVal.value = items.value[index] ?? ''
  await nextTick()
  const inputEl = Array.isArray(editInputRef.value) ? editInputRef.value[0] : editInputRef.value
  inputEl?.focus()
}

const cancelEdit = () => {
  editingIndex.value = null
  editingOriginal.value = null
  editingVal.value = ''
}

const commitEdit = () => {
  if (editingIndex.value === null) return
  const idx = editingIndex.value
  if (items.value[idx] !== editingOriginal.value) {
    cancelEdit()
    return
  }
  const nextVal = editingVal.value.trim()
  if (!nextVal) {
    cancelEdit()
    return
  }
  const duplicate = items.value.some((item, i) => i !== idx && item === nextVal)
  if (!duplicate) {
    const next = [...items.value]
    next[idx] = nextVal
    emit('update:modelValue', next)
  }
  cancelEdit()
}

const onEditEnter = (e: KeyboardEvent) => {
  if (e.isComposing || isComposing.value || e.keyCode === 229) return
  e.preventDefault()
  commitEdit()
}

const onEditEsc = (e: KeyboardEvent) => {
  if (e.isComposing || isComposing.value || e.keyCode === 229) return
  e.preventDefault()
  cancelEdit()
}

const onAddEnter = (e: KeyboardEvent) => {
  if (e.isComposing || isComposing.value || e.keyCode === 229) return
  e.preventDefault()
  addItem(draftVal.value, true)
}

const onAddEsc = (e: KeyboardEvent) => {
  if (e.isComposing || isComposing.value || e.keyCode === 229) return
  e.preventDefault()
  cancelAdd()
}

watch(items, (next) => {
  if (editingIndex.value !== null && next[editingIndex.value] !== editingOriginal.value) {
    cancelEdit()
  }
})

const onAddFocus = () => {
  if (blurTimer) {
    clearTimeout(blurTimer)
    blurTimer = null
  }
  focused.value = true
}

const onAddBlur = () => {
  if (props.allowCreate && draftVal.value.trim()) {
    addItem(draftVal.value, false)
  }
  blurTimer = setTimeout(() => {
    focused.value = false
    if (!draftVal.value.trim()) adding.value = false
    blurTimer = null
  }, 120)
}
</script>

<template>
  <div class="tw:relative">
    <div
      class="tw:divide-y tw:divide-border/70 tw:overflow-hidden tw:rounded-lg tw:border tw:border-border tw:bg-background"
      :class="disabled ? 'tw:opacity-60' : ''"
    >
      <!-- Existing items -->
      <div
        v-for="(item, index) in items"
        :key="`${item}-${index}`"
        class="tw:flex tw:min-h-[38px] tw:items-center tw:justify-between tw:gap-2 tw:px-3 tw:py-1.5 tw:transition-colors tw:hover:bg-accent/40"
      >
        <template v-if="editingIndex === index">
          <input
            ref="editInputRef"
            v-model="editingVal"
            type="text"
            class="tw:box-border tw:h-7 tw:min-w-0 tw:flex-1 tw:rounded-md tw:border tw:border-ring tw:bg-card tw:px-2 tw:font-mono tw:text-xs tw:text-foreground tw:outline-none"
            @compositionstart="isComposing = true"
            @compositionend="isComposing = false"
            @blur="commitEdit"
            @keydown.enter="onEditEnter"
            @keydown.esc="onEditEsc"
          />
          <div class="tw:inline-flex tw:shrink-0 tw:items-center tw:gap-1">
            <button
              type="button"
              aria-label="Save"
              class="tw:inline-flex tw:h-6 tw:w-6 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-brand tw:transition-colors tw:hover:bg-brand-soft"
              @mousedown.prevent
              @click="commitEdit"
            >
              <Check class="tw:h-3.5 tw:w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Cancel"
              class="tw:inline-flex tw:h-6 tw:w-6 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground"
              @mousedown.prevent
              @click="cancelEdit"
            >
              <X class="tw:h-3.5 tw:w-3.5" />
            </button>
          </div>
        </template>
        <template v-else>
          <span class="tw:min-w-0 tw:flex-1 tw:truncate tw:font-mono tw:text-xs tw:text-foreground" :title="item">
            {{ item }}
          </span>
          <div v-if="!disabled" class="tw:inline-flex tw:shrink-0 tw:items-center tw:gap-0.5">
            <button
              v-if="allowCreate"
              type="button"
              aria-label="Edit"
              class="tw:inline-flex tw:h-6 tw:w-6 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground"
              @click="startEdit(index)"
            >
              <Pencil class="tw:h-3 tw:w-3" />
            </button>
            <button
              type="button"
              aria-label="close"
              class="tw:inline-flex tw:h-6 tw:w-6 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-destructive/10 tw:hover:text-destructive"
              @click="removeItem(index)"
            >
              <Trash2 class="tw:h-3.5 tw:w-3.5" />
            </button>
          </div>
        </template>
      </div>

      <!-- Inline Add Row (inside the same list) -->
      <div v-if="adding && !disabled" class="tw:flex tw:min-h-[38px] tw:items-center tw:gap-2 tw:bg-muted/20 tw:px-3 tw:py-1.5">
        <input
          ref="addInputRef"
          v-model="draftVal"
          type="text"
          :placeholder="placeholder"
          class="tw:box-border tw:h-7 tw:min-w-0 tw:flex-1 tw:border-0 tw:bg-transparent tw:p-0 tw:font-mono tw:text-xs tw:text-foreground tw:outline-none tw:placeholder:font-sans tw:placeholder:text-muted-foreground"
          @compositionstart="isComposing = true"
          @compositionend="isComposing = false"
          @focus="onAddFocus"
          @blur="onAddBlur"
          @keydown.enter="onAddEnter"
          @keydown.esc="onAddEsc"
        />
        <div class="tw:inline-flex tw:shrink-0 tw:items-center tw:gap-1">
          <button
            type="button"
            aria-label="Confirm"
            class="tw:inline-flex tw:h-6 tw:w-6 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-brand tw:transition-colors tw:hover:bg-brand-soft"
            @mousedown.prevent
            @click="addItem(draftVal, false)"
          >
            <Check class="tw:h-3.5 tw:w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Cancel"
            class="tw:inline-flex tw:h-6 tw:w-6 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground"
            @mousedown.prevent
            @click="cancelAdd"
          >
            <X class="tw:h-3.5 tw:w-3.5" />
          </button>
        </div>
      </div>

      <!-- Integrated "+ Add" row button -->
      <button
        v-else-if="!disabled"
        type="button"
        class="tw:flex tw:min-h-[38px] tw:w-full tw:cursor-pointer tw:items-center tw:gap-2 tw:border-0 tw:bg-muted/15 tw:px-3 tw:py-2 tw:text-start tw:text-xs tw:font-medium tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent/50 tw:hover:text-foreground"
        @click="startAdd"
      >
        <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span class="tw:truncate">{{ addLabel || placeholder || 'Add' }}</span>
      </button>

      <!-- Disabled empty state -->
      <div
        v-else-if="items.length === 0"
        class="tw:px-3 tw:py-2.5 tw:text-xs tw:text-muted-foreground"
      >
        {{ emptyText || placeholder || '—' }}
      </div>
    </div>

    <!-- Optional Suggestions Dropdown -->
    <div
      v-if="adding && focused && filteredOptions.length > 0 && !disabled"
      class="tw:absolute tw:inset-x-0 tw:top-full tw:z-40 tw:mt-1 tw:max-h-48 tw:overflow-y-auto tw:rounded-lg tw:border tw:border-border tw:bg-card tw:p-1 tw:shadow-md"
    >
      <button
        v-for="opt in filteredOptions"
        :key="opt.value"
        type="button"
        class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:rounded-md tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-1.5 tw:text-start tw:text-xs tw:text-foreground tw:transition-colors tw:hover:bg-accent"
        @mousedown.left.prevent="addItem(opt.value, true)"
      >
        <span class="tw:truncate">{{ opt.label }}</span>
      </button>
    </div>
  </div>
</template>
