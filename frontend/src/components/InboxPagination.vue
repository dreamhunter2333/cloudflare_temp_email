<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { useScopedI18n } from '@/i18n/app'
import UiButton from '@/components/ui/UiButton.vue'

defineProps({
  hasMore: Boolean,
  disabled: Boolean,
  compact: Boolean,
})
const page = defineModel('page', { type: Number, required: true })
const pageSize = defineModel('pageSize', { type: Number, required: true })
const { t: tPage } = useScopedI18n('views.index.SimpleIndex')

const changePageSize = (size: number) => {
  page.value = 1
  pageSize.value = size
}
</script>

<template>
  <div class="tw:inline-flex tw:items-center tw:gap-2">
    <div class="tw:inline-flex tw:items-center tw:gap-1">
      <UiButton
        :size="compact ? 'xs' : 'sm'"
        variant="outline"
        :aria-label="tPage('prevPage')"
        :disabled="disabled || page <= 1"
        @click="page--"
      >
        <ChevronLeft class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:rtl:rotate-180" />
        <span v-if="!compact">{{ tPage('prevPage') }}</span>
      </UiButton>
      <UiButton
        :size="compact ? 'xs' : 'sm'"
        variant="outline"
        :aria-label="tPage('nextPage')"
        :disabled="disabled || !hasMore"
        @click="page++"
      >
        <span v-if="!compact">{{ tPage('nextPage') }}</span>
        <ChevronRight class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:rtl:rotate-180" />
      </UiButton>
    </div>
    <n-pagination v-if="!compact" :page-size="pageSize" :page-sizes="[20, 50, 100]" :display-order="['size-picker']"
      :disabled="disabled" show-size-picker @update:page-size="changePageSize" />
  </div>
</template>
