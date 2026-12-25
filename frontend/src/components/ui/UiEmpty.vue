<script setup lang="ts">
import type { Component, PropType } from 'vue'
import { Inbox } from '@lucide/vue'

defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  icon: { type: [Object, Function] as PropType<Component>, default: undefined },
})
</script>

<template>
  <div class="flex flex-col items-center justify-center text-center py-14 px-6">
    <div class="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground mb-3.5">
      <component :is="icon ?? Inbox" class="h-5 w-5" />
    </div>
    <p v-if="title" class="text-sm font-medium text-foreground m-0">{{ title }}</p>
    <p v-if="description" class="mt-1 text-xs text-muted-foreground max-w-xs leading-relaxed m-0">{{ description }}</p>
    <div v-if="$slots.actions" class="mt-4 flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
