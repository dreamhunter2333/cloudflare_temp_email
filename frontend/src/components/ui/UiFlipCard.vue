<script setup lang="ts">
import type { PropType } from 'vue'
import { cn } from '@/lib/utils'

defineProps({
  flipped: { type: Boolean, default: false },
  bordered: { type: Boolean, default: true },
  padded: { type: Boolean, default: true },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
  faceClass: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})
</script>

<template>
  <div :class="cn('ui-flip-card tw:box-border tw:w-full', $props.class)">
    <div class="ui-flip-card-inner" :class="{ 'is-flipped': flipped }">
      <section
        :aria-hidden="flipped || undefined"
        :inert="flipped || undefined"
        :class="cn(
          'ui-flip-card-face ui-flip-card-front tw:box-border tw:rounded-xl tw:bg-card tw:text-card-foreground',
          bordered && 'tw:border tw:border-border tw:shadow-xs',
          padded && 'tw:p-5',
          flipped && 'tw:invisible tw:pointer-events-none',
          faceClass,
        )"
      >
        <slot name="front" />
      </section>

      <section
        :aria-hidden="!flipped || undefined"
        :inert="!flipped || undefined"
        :class="cn(
          'ui-flip-card-face ui-flip-card-back tw:box-border tw:flex tw:flex-col tw:rounded-xl tw:bg-card tw:text-card-foreground',
          bordered && 'tw:border tw:border-border tw:shadow-xs',
          padded && 'tw:p-5',
          !flipped && 'tw:invisible tw:pointer-events-none',
          faceClass,
        )"
      >
        <slot name="back" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.ui-flip-card-inner {
  display: grid;
  grid-template-areas: "face";
  width: 100%;
}

.ui-flip-card-face {
  grid-area: face;
  width: 100%;
}
</style>
