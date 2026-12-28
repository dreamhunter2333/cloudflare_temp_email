<script setup lang="ts">
import { computed, ref, type PropType } from 'vue'
import { cva, type VariantProps } from 'class-variance-authority'
import { X } from '@lucide/vue'
import { cn } from '@/lib/utils'
import { useUiLabel } from './useUiLabel'

const alertVariants = cva(
  'tw:box-border tw:relative tw:flex tw:items-start tw:gap-2.5 tw:rounded-lg tw:border tw:px-3.5 tw:py-2.5 tw:text-xs tw:leading-relaxed tw:wrap-anywhere',
  {
    variants: {
      variant: {
        default: 'tw:border-border tw:bg-muted/50 tw:text-foreground',
        info: 'tw:border-brand/25 tw:bg-brand-soft tw:text-foreground',
        warning: 'tw:border-amber-500/35 tw:bg-amber-500/10 tw:text-amber-800 tw:dark:text-amber-300',
        destructive: 'tw:border-destructive/35 tw:bg-destructive/10 tw:text-destructive tw:dark:text-red-400',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

type AlertVariants = VariantProps<typeof alertVariants>

const props = defineProps({
  variant: { type: String as PropType<AlertVariants['variant']>, default: 'default' },
  closable: { type: Boolean, default: false },
  dismissLabel: { type: String, default: '' },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const emit = defineEmits<{
  close: []
}>()

const uiLabel = useUiLabel()
const dismissed = ref(false)
const classes = computed(() => cn(alertVariants({ variant: props.variant }), props.class))
const handleClose = () => {
  dismissed.value = true
  emit('close')
}
</script>

<template>
  <div v-if="!dismissed" role="alert" :class="classes">
    <div class="tw:min-w-0 tw:flex-1">
      <slot />
    </div>
    <button
      v-if="closable"
      type="button"
      :aria-label="dismissLabel || uiLabel('dismiss', 'Dismiss')"
      @click="handleClose"
      class="tw:shrink-0 tw:inline-flex tw:h-5 tw:w-5 tw:items-center tw:justify-center tw:rounded tw:border-0 tw:bg-transparent tw:text-current tw:opacity-65 tw:hover:opacity-100 tw:cursor-pointer"
    >
      <X class="tw:h-3.5 tw:w-3.5" />
    </button>
  </div>
</template>
