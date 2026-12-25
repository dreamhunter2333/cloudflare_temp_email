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
  <section :class="cn('rounded-xl border border-border bg-card text-card-foreground', $props.class)">
    <header
      v-if="title || description || $slots.header || $slots.actions"
      class="flex items-start justify-between gap-4 border-b border-border px-5 py-4"
    >
      <div class="min-w-0">
        <slot name="header">
          <h2 v-if="title" class="text-sm font-semibold text-foreground m-0">{{ title }}</h2>
          <p v-if="description" class="mt-0.5 text-xs text-muted-foreground m-0 leading-relaxed">{{ description }}</p>
        </slot>
      </div>
      <div v-if="$slots.actions" class="flex items-center gap-2 shrink-0">
        <slot name="actions" />
      </div>
    </header>
    <div :class="padded ? 'p-5' : ''">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="border-t border-border px-5 py-3.5 bg-muted/40 rounded-b-xl">
      <slot name="footer" />
    </footer>
  </section>
</template>
