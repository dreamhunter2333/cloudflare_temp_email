<script setup lang="ts">
import type { PropType } from 'vue'
import { cn } from '@/lib/utils'

defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  padded: { type: Boolean, default: true },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})
</script>

<template>
  <section :class="cn('tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:text-card-foreground', $props.class)">
    <header
      v-if="title || description || $slots.header || $slots.actions"
      class="tw:flex tw:items-start tw:justify-between tw:gap-4 tw:border-b tw:border-border tw:px-5 tw:py-4"
    >
      <div class="tw:min-w-0">
        <slot name="header">
          <h2 v-if="title" class="tw:text-sm tw:font-semibold tw:text-foreground tw:m-0">{{ title }}</h2>
          <p v-if="description" class="tw:mt-0.5 tw:text-xs tw:text-muted-foreground tw:m-0 tw:leading-relaxed">{{ description }}</p>
        </slot>
      </div>
      <div v-if="$slots.actions" class="tw:flex tw:items-center tw:gap-2 tw:shrink-0">
        <slot name="actions" />
      </div>
    </header>
    <div :class="padded ? 'tw:p-5' : ''">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="tw:border-t tw:border-border tw:px-5 tw:py-3.5 tw:bg-muted/40 tw:rounded-b-xl">
      <slot name="footer" />
    </footer>
  </section>
</template>
