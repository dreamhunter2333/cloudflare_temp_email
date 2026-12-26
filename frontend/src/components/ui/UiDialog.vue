<script setup lang="ts">
import { onBeforeUnmount, watch, type PropType } from 'vue'
import { X } from '@lucide/vue'
import { cn } from '@/lib/utils'

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  class: { type: [String, Array, Object] as PropType<string | unknown[] | Record<string, boolean>>, default: '' },
})

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
}>()

const close = () => emit('update:show', false)

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.show) {
    close()
  }
}

watch(
  () => props.show,
  (open) => {
    if (typeof window === 'undefined') return
    if (open) {
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="show"
      role="dialog"
      aria-modal="true"
      class="tw:fixed tw:inset-0 tw:z-[2000] tw:flex tw:items-center tw:justify-center tw:bg-black/45 tw:backdrop-blur-[2px] tw:p-3"
      @click.self="close"
    >
      <div
        :class="cn(
          'tw:box-border tw:w-full tw:max-w-[460px] tw:rounded-xl tw:border tw:border-border tw:bg-card tw:text-card-foreground tw:shadow-lg',
          $props.class,
        )"
      >
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:px-5 tw:py-3.5">
          <h3 class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground tw:truncate">{{ title }}</h3>
          <button
            type="button"
            aria-label="Close"
            @click="close"
            class="tw:inline-flex tw:h-7 tw:w-7 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-md tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground tw:cursor-pointer"
          >
            <X class="tw:h-4 tw:w-4" />
          </button>
        </div>
        <div class="tw:p-5">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>
