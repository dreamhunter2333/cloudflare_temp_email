<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'tw:box-border tw:inline-flex tw:items-center tw:gap-1 tw:rounded-md tw:px-2 tw:py-0.5 tw:text-xs tw:font-medium tw:transition-colors tw:tabular-nums',
  {
    variants: {
      variant: {
        default: 'tw:bg-secondary tw:text-secondary-foreground',
        brand: 'tw:bg-brand-soft tw:text-brand',
        outline: 'tw:border tw:border-border tw:text-muted-foreground tw:bg-transparent',
        success: 'tw:bg-emerald-500/12 tw:text-emerald-700 tw:dark:text-emerald-400',
        warning: 'tw:bg-amber-500/12 tw:text-amber-700 tw:dark:text-amber-400',
        destructive: 'tw:bg-red-500/12 tw:text-red-700 tw:dark:text-red-400',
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
