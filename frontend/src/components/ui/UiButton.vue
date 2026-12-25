<script setup lang="ts">
import { computed, useAttrs, type PropType } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from '@lucide/vue'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const buttonVariants = cva(
  'tw:box-border tw:inline-flex tw:items-center tw:justify-center tw:gap-2 tw:whitespace-nowrap tw:rounded-lg tw:border-0 tw:bg-transparent tw:text-sm tw:font-medium tw:transition-colors tw:duration-150 tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60 tw:focus-visible:ring-offset-1 tw:focus-visible:ring-offset-background tw:disabled:pointer-events-none tw:disabled:opacity-50 tw:cursor-pointer tw:select-none',
  {
    variants: {
      variant: {
        default: 'tw:bg-primary tw:text-primary-foreground tw:hover:opacity-90',
        brand: 'tw:bg-brand tw:text-brand-foreground tw:hover:opacity-90',
        secondary: 'tw:bg-secondary tw:text-secondary-foreground tw:hover:bg-accent tw:border tw:border-border/60',
        outline: 'tw:border tw:border-border tw:bg-card tw:text-foreground tw:hover:bg-accent',
        ghost: 'tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground',
        destructive: 'tw:bg-destructive tw:text-destructive-foreground tw:hover:opacity-90',
        'destructive-outline': 'tw:border tw:border-destructive/30 tw:bg-destructive/5 tw:text-destructive tw:dark:text-red-400 tw:hover:bg-destructive/10',
        link: 'tw:text-brand tw:underline-offset-4 tw:hover:underline tw:p-0 tw:h-auto',
      },
      size: {
        xs: 'tw:h-7 tw:px-2.5 tw:text-xs tw:rounded-md',
        sm: 'tw:h-8 tw:px-3 tw:text-xs tw:rounded-lg',
        md: 'tw:h-9 tw:px-3.5 tw:text-sm tw:rounded-lg',
        lg: 'tw:h-10 tw:px-4 tw:text-sm tw:rounded-lg',
        icon: 'tw:h-9 tw:w-9 tw:p-0',
        'icon-sm': 'tw:h-8 tw:w-8 tw:p-0',
        'icon-xs': 'tw:h-7 tw:w-7 tw:p-0 tw:rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)

type ButtonVariants = VariantProps<typeof buttonVariants>

const props = defineProps({
  as: { type: String, default: 'button' },
  type: { type: String, default: 'button' },
  variant: { type: String as PropType<ButtonVariants['variant']>, default: 'default' },
  size: { type: String as PropType<ButtonVariants['size']>, default: 'md' },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const BLOCKED_DISABLED_ATTRS = new Set(['href', 'tabindex', 'tabIndex'])
const BLOCKED_DISABLED_LISTENER_RE = /^(onClick|onDblclick|onKeydown|onKeyup|onKeypress)/

const attrs = useAttrs()
const isNativeButton = computed(() => props.as === 'button')
const isDisabled = computed(() => props.disabled || props.loading)

const preventDisabledClick = (event: MouseEvent) => {
  event.preventDefault()
  event.stopImmediatePropagation()
}

const preventDisabledKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    event.stopImmediatePropagation()
  }
}

const getRootAttrs = (): Record<string, unknown> => {
  if (isNativeButton.value || !isDisabled.value) {
    return attrs
  }
  const filtered: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(attrs)) {
    if (BLOCKED_DISABLED_ATTRS.has(key) || BLOCKED_DISABLED_LISTENER_RE.test(key)) {
      continue
    }
    filtered[key] = value
  }
  return {
    ...filtered,
    'aria-disabled': 'true',
    tabindex: -1,
    onClick: preventDisabledClick,
    onClickCapture: preventDisabledClick,
    onKeydown: preventDisabledKeydown,
    onKeydownCapture: preventDisabledKeydown,
  }
}

const classes = computed(() =>
  cn(
    buttonVariants({ variant: props.variant, size: props.size }),
    props.variant === 'link' && 'tw:h-auto tw:p-0',
    !isNativeButton.value && isDisabled.value && 'tw:pointer-events-none tw:opacity-50',
    props.block && 'tw:w-full',
    props.class,
  ),
)
</script>

<template>
  <component
    :is="as"
    v-bind="getRootAttrs()"
    :type="isNativeButton ? type : undefined"
    :disabled="isNativeButton ? isDisabled : undefined"
    :aria-busy="loading || undefined"
    :class="classes"
  >
    <Loader2 v-if="loading" class="tw:h-3.5 tw:w-3.5 tw:animate-spin tw:shrink-0" />
    <slot />
  </component>
</template>
