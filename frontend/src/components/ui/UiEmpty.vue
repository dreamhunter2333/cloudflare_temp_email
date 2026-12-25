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
  <div class="tw:box-border tw:flex tw:flex-col tw:items-center tw:justify-center tw:text-center tw:py-14 tw:px-6">
    <div class="tw:flex tw:h-12 tw:w-12 tw:items-center tw:justify-center tw:rounded-xl tw:border tw:border-border tw:bg-muted/60 tw:text-muted-foreground tw:mb-3.5">
      <component :is="icon ?? Inbox" class="tw:h-5 tw:w-5" />
    </div>
    <p v-if="title" class="tw:text-sm tw:font-medium tw:text-foreground tw:m-0">{{ title }}</p>
    <p v-if="description" class="tw:mt-1 tw:text-xs tw:text-muted-foreground tw:max-w-xs tw:leading-relaxed tw:m-0">{{ description }}</p>
    <div v-if="$slots.actions" class="tw:mt-4 tw:flex tw:items-center tw:gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
