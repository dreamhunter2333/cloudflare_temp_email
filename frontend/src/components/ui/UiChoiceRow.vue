<script setup lang="ts">
import { computed, useTemplateRef, type Component } from 'vue'
import { useElementSize } from '@vueuse/core'
import UiRadio from './UiRadio.vue'
import UiSelect from './UiSelect.vue'

defineProps<{
  label: string
  options: { value: string; label: string; icon?: Component; disabled?: boolean }[]
  name?: string
  disabled?: boolean
  hideLabel?: boolean
}>()
const value = defineModel<string>({ required: true })
const { width: available } = useElementSize(useTemplateRef('controls'))
const { width: required } = useElementSize(useTemplateRef('choices'), undefined, { box: 'border-box' })
const compact = computed(() => required.value > available.value)
</script>

<template>
  <div class="tw:flex tw:items-center tw:gap-3">
    <span v-if="!hideLabel" class="tw:max-w-1/2 tw:wrap-anywhere tw:text-sm tw:font-medium tw:text-foreground">{{ label }}</span>
    <div ref="controls" class="tw:min-w-0 tw:flex-1">
      <div :class="{ 'tw:invisible tw:h-0 tw:overflow-hidden': compact }">
        <div ref="choices" :role="name ? 'radiogroup' : 'group'" :aria-label="label"
          class="tw:ms-auto tw:flex tw:w-max tw:gap-1 tw:rounded-lg tw:bg-muted tw:p-1">
          <template v-if="name">
            <UiRadio v-for="opt in options" :key="opt.value" v-model="value" :name="name"
              :value="opt.value" variant="segmented" :disabled="disabled || opt.disabled">
              {{ opt.label }}
            </UiRadio>
          </template>
          <button v-for="opt in options" v-else :key="opt.value" type="button" :aria-pressed="value === opt.value"
            :disabled="disabled || opt.disabled"
            class="tw:inline-flex tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-md tw:py-1.5 tw:px-3 tw:text-xs tw:font-medium tw:border-0 tw:cursor-pointer tw:disabled:cursor-not-allowed tw:disabled:opacity-50"
            :class="value === opt.value
              ? 'tw:bg-card tw:text-foreground tw:shadow-2xs tw:ring-1 tw:ring-border'
              : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground'"
            @click="value = opt.value">
            <component v-if="opt.icon" :is="opt.icon" class="tw:size-3.5" :class="{ 'tw:text-brand': value === opt.value }" />
            {{ opt.label }}
          </button>
        </div>
      </div>
      <UiSelect v-if="compact" v-model="value" :aria-label="label" :options="options" :disabled="disabled"
        size="sm" :class="hideLabel ? '' : 'tw:ms-auto tw:max-w-44'" />
    </div>
  </div>
</template>
