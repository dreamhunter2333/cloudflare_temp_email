<script setup lang="ts">
import type { PropType } from 'vue'
import { cn } from '@/lib/utils'

defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})
</script>

<template>
  <div :class="cn('tw:box-border tw:flex tw:flex-col tw:gap-3 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between tw:pb-5 tw:mb-5 tw:border-b tw:border-border', $props.class)">
    <div class="tw:min-w-0">
      <h1 v-if="title" class="tw:text-xl tw:font-semibold tw:tracking-tight tw:text-foreground tw:truncate tw:m-0">
        {{ title }}
      </h1>
      <p v-if="description" class="tw:mt-1 tw:text-sm tw:text-muted-foreground tw:m-0">
        {{ description }}
      </p>
      <slot name="subtitle" />
    </div>
    <div v-if="$slots.actions" class="tw:flex tw:items-center tw:gap-2 tw:shrink-0 tw:flex-wrap">
      <slot name="actions" />
    </div>
  </div>
</template>
