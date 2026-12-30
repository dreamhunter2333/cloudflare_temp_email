<script setup lang="ts">
import { Save } from '@lucide/vue'
import UiButton from './UiButton.vue'

withDefaults(defineProps<{
  title: string
  description?: string
  saveLabel?: string
  saving?: boolean
  loading?: boolean
  showSave?: boolean
}>(), {
  description: undefined,
  saveLabel: 'Save',
  saving: false,
  loading: false,
  showSave: true,
})

const emit = defineEmits<{
  (e: 'save'): void
}>()
</script>

<template>
  <div class="tw:box-border tw:mx-auto tw:w-full tw:max-w-[920px] tw:rounded-xl tw:border tw:border-border tw:bg-card tw:text-start tw:shadow-xs">
    <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:px-5 tw:py-4">
      <div class="tw:min-w-0 tw:flex-1">
        <h2 class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground">
          {{ title }}
        </h2>
        <p v-if="description" class="tw:mt-0.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">
          {{ description }}
        </p>
      </div>
      <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
        <slot name="actions" />
        <UiButton
          v-if="showSave"
          variant="brand"
          size="sm"
          :loading="saving"
          :disabled="loading || saving"
          @click="emit('save')"
        >
          <Save class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ saveLabel }}</span>
        </UiButton>
      </div>
    </div>

    <div class="tw:p-5">
      <div v-if="loading" class="tw:space-y-3" aria-busy="true">
        <div class="tw:h-4 tw:w-1/3 tw:animate-pulse tw:rounded tw:bg-muted" />
        <div class="tw:h-9 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
        <div class="tw:h-4 tw:w-1/4 tw:animate-pulse tw:rounded tw:bg-muted" />
        <div class="tw:h-9 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
      </div>
      <div v-else class="tw:space-y-4">
        <slot />
      </div>
    </div>
  </div>
</template>
