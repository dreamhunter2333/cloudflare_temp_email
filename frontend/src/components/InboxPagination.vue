<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { useScopedI18n } from '@/i18n/app'
import UiButton from '@/components/ui/UiButton.vue'
import UiSelect from '@/components/ui/UiSelect.vue'

defineProps({
  hasMore: Boolean,
  disabled: Boolean,
  compact: Boolean,
})
const page = defineModel('page', { type: Number, required: true })
const pageSize = defineModel('pageSize', { type: Number, required: true })
const { t: tPage } = useScopedI18n('views.index.SimpleIndex')
const { t: uiT } = useScopedI18n('components.ui')
const pageSizes = computed(() => [20, 50, 100].map(value => ({
  label: `${value} / ${uiT('page')}`,
  value,
})))

const changePageSize = (size: string | number) => {
  page.value = 1
  pageSize.value = Number(size)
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
    <UiSelect v-if="!compact" :model-value="pageSize" :options="pageSizes" :aria-label="uiT('pageSize')"
      size="sm" class="tw:w-auto tw:min-w-[92px]" :disabled="disabled" @update:model-value="changePageSize" />
  </div>
</template>
