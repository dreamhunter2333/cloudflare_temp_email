<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium transition-colors tabular-nums',
  {
    variants: {
      variant: {
        default: 'bg-secondary text-secondary-foreground',
        brand: 'bg-brand-soft text-brand',
        outline: 'border border-border text-muted-foreground bg-transparent',
        success: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400',
        warning: 'bg-amber-500/12 text-amber-700 dark:text-amber-400',
        destructive: 'bg-red-500/12 text-red-700 dark:text-red-400',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type BadgeVariants = VariantProps<typeof badgeVariants>

const props = defineProps({
  variant: { type: String as PropType<BadgeVariants['variant']>, default: 'default' },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const classes = computed(() => cn(badgeVariants({ variant: props.variant }), props.class))
</script>

<template>
  <span :class="classes"><slot /></span>
</template>
