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
  <div :class="cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-5 mb-5 border-b border-border', $props.class)">
    <div class="min-w-0">
      <h1 v-if="title" class="text-xl font-semibold tracking-tight text-foreground truncate m-0">
        {{ title }}
      </h1>
      <p v-if="description" class="mt-1 text-sm text-muted-foreground m-0">
        {{ description }}
      </p>
      <slot name="subtitle" />
    </div>
    <div v-if="$slots.actions" class="flex items-center gap-2 shrink-0 flex-wrap">
      <slot name="actions" />
    </div>
  </div>
</template>
