<script setup lang="ts">
import type { PropType } from 'vue'
import { cn } from '@/lib/utils'

defineProps({
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})
</script>

<template>
  <div
    role="separator"
    :class="cn('tw:flex tw:w-full tw:items-center tw:gap-3', $props.class)"
  >
    <span class="tw:h-px tw:flex-1 tw:bg-border" />
    <span v-if="$slots.default" class="tw:text-xs tw:text-muted-foreground tw:shrink-0">
      <slot />
    </span>
    <span v-if="$slots.default" class="tw:h-px tw:flex-1 tw:bg-border" />
  </div>
</template>
