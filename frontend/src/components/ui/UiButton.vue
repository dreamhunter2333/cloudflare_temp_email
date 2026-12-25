<script setup lang="ts">
import { computed, useAttrs, type PropType } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from '@lucide/vue'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border-0 bg-transparent text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:opacity-90',
        brand: 'bg-brand text-brand-foreground hover:opacity-90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-accent border border-border/60',
        outline: 'border border-border bg-card text-foreground hover:bg-accent',
        ghost: 'text-muted-foreground hover:bg-accent hover:text-foreground',
        destructive: 'bg-destructive text-destructive-foreground hover:opacity-90',
        'destructive-outline': 'border border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive/10',
        link: 'text-brand underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        xs: 'h-7 px-2.5 text-xs rounded-md',
        sm: 'h-8 px-3 text-xs rounded-lg',
        md: 'h-9 px-3.5 text-sm rounded-lg',
        lg: 'h-10 px-4 text-sm rounded-lg',
        icon: 'h-9 w-9 p-0',
        'icon-sm': 'h-8 w-8 p-0',
        'icon-xs': 'h-7 w-7 p-0 rounded-md',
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
    props.variant === 'link' && 'h-auto p-0',
    !isNativeButton.value && isDisabled.value && 'pointer-events-none opacity-50',
    props.block && 'w-full',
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
    <Loader2 v-if="loading" class="h-3.5 w-3.5 animate-spin shrink-0" />
    <slot />
  </component>
</template>
