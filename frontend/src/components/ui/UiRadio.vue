<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: string
  value: string
  name: string
  disabled?: boolean
  variant?: 'inline' | 'card' | 'segmented'
}>(), {
  disabled: false,
  variant: 'inline',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const checked = computed(() => props.modelValue === props.value)
</script>

<template>
  <label
    class="tw:relative tw:flex tw:select-none tw:transition-colors"
    :class="[
      variant === 'segmented'
        ? [
            'tw:items-center tw:justify-center tw:rounded-md tw:px-3 tw:py-1.5 tw:text-xs tw:font-medium tw:has-[:focus-visible]:ring-2 tw:has-[:focus-visible]:ring-ring/60',
            checked
              ? 'tw:bg-card tw:text-foreground tw:shadow-2xs'
              : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground',
          ]
        : variant === 'card'
          ? [
              'tw:items-start tw:gap-2.5 tw:rounded-lg tw:border tw:px-3 tw:py-2.5 tw:text-[13px]',
              checked
                ? 'tw:border-brand/60 tw:bg-brand-soft/25 tw:text-foreground tw:font-medium'
                : 'tw:border-border tw:bg-background tw:text-muted-foreground tw:hover:bg-accent/40 tw:hover:text-foreground',
            ]
          : 'tw:items-center tw:gap-2 tw:text-[13px] tw:text-foreground',
      disabled ? 'tw:cursor-not-allowed tw:opacity-55' : 'tw:cursor-pointer',
    ]"
  >
    <input
      v-if="variant === 'segmented'"
      :checked="checked"
      type="radio"
      :name="name"
      :value="value"
      :disabled="disabled"
      class="tw:absolute tw:inset-0 tw:z-10 tw:m-0 tw:h-full tw:w-full tw:cursor-pointer tw:opacity-0 tw:peer tw:disabled:cursor-not-allowed"
      @change="emit('update:modelValue', value)"
    />
    <span
      v-else
      class="tw:relative tw:inline-flex tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:items-center tw:justify-center"
      :class="variant === 'card' ? 'tw:mt-0.5' : ''"
    >
      <input
        :checked="checked"
        type="radio"
        :name="name"
        :value="value"
        :disabled="disabled"
        class="tw:absolute tw:inset-0 tw:z-10 tw:m-0 tw:h-full tw:w-full tw:cursor-pointer tw:opacity-0 tw:peer tw:disabled:cursor-not-allowed"
        @change="emit('update:modelValue', value)"
      />
      <span
        aria-hidden="true"
        class="tw:inline-flex tw:h-3.5 tw:w-3.5 tw:items-center tw:justify-center tw:rounded-full tw:border tw:bg-transparent tw:transition-colors tw:peer-focus-visible:ring-2 tw:peer-focus-visible:ring-ring/60 tw:peer-focus-visible:ring-offset-1 tw:peer-focus-visible:ring-offset-background"
        :class="checked ? 'tw:border-brand' : 'tw:border-muted-foreground/45'"
      >
        <span
          class="tw:h-1.5 tw:w-1.5 tw:rounded-full tw:bg-brand tw:transition-transform tw:duration-150"
          :class="checked ? 'tw:scale-100' : 'tw:scale-0'"
        />
      </span>
    </span>
    <span class="tw:min-w-0" :class="variant === 'segmented' ? 'tw:whitespace-nowrap' : 'tw:flex-1'">
      <slot />
    </span>
  </label>
</template>
