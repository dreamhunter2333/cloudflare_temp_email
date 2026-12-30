<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch, type PropType } from 'vue'
import { useElementSize } from '@vueuse/core'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import UiSelect from './UiSelect.vue'
import { useUiLabel } from './useUiLabel'

const props = defineProps({
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 20 },
  itemCount: { type: Number, default: 0 },
  pageSizes: { type: Array as PropType<number[]>, default: () => [20, 50, 100] },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits<{
  (e: 'update:page', value: number): void
  (e: 'update:pageSize', value: number): void
}>()

const uiLabel = useUiLabel()

const pageCount = computed(() => Math.max(1, Math.ceil(props.itemCount / Math.max(1, props.pageSize))))

watch(pageCount, (nextPageCount) => {
  if (props.page > nextPageCount) {
    emit('update:page', nextPageCount)
  }
})

const compact = ref(false)
const visiblePages = computed<Array<number | 'ellipsis-left' | 'ellipsis-right'>>(() => {
  const total = pageCount.value
  const current = props.page
  if (total <= (compact.value ? 3 : 7)) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const items: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1]
  const radius = compact.value ? 0 : 1
  const start = Math.max(2, current - radius)
  const end = Math.min(total - 1, current + radius)
  if (start > 2) items.push('ellipsis-left')
  for (let p = start; p <= end; p++) items.push(p)
  if (end < total - 1) items.push('ellipsis-right')
  items.push(total)
  return items
})

const pageStrip = useTemplateRef('pageStrip')
const { width } = useElementSize(pageStrip)

watch([width, () => props.page, pageCount], async () => {
  compact.value = false
  await nextTick()
  const strip = pageStrip.value
  if (strip) {
    compact.value = strip.scrollWidth > strip.clientWidth
    await nextTick()
    const activeBtn = strip.querySelector<HTMLElement>('[aria-current="page"]')
    if (activeBtn) {
      const stripRect = strip.getBoundingClientRect()
      const buttonRect = activeBtn.getBoundingClientRect()
      if (buttonRect.left < stripRect.left) {
        strip.scrollLeft += buttonRect.left - stripRect.left
      } else if (buttonRect.right > stripRect.right) {
        strip.scrollLeft += buttonRect.right - stripRect.right
      }
    }
  }
})

const goToPage = (target: number) => {
  if (props.disabled) return
  const clamped = Math.min(Math.max(1, target), pageCount.value)
  if (clamped !== props.page) {
    emit('update:page', clamped)
  }
}

const pageSizeOptions = computed(() =>
  props.pageSizes.map((size) => ({
    label: `${size} / ${uiLabel('page', 'page')}`,
    value: size,
  })),
)

const onPageSizeChange = (val: string | number | null) => {
  if (props.disabled) return
  const next = Number(val)
  if (Number.isFinite(next) && next > 0 && next !== props.pageSize) {
    const lastPage = Math.max(1, Math.ceil(props.itemCount / next))
    if (props.page > lastPage) {
      emit('update:page', lastPage)
    }
    emit('update:pageSize', next)
  }
}
</script>

<template>
  <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2.5 tw:text-xs tw:text-muted-foreground tw:tabular-nums">
    <div class="tw:flex tw:items-center tw:gap-2">
      <slot name="prefix" :item-count="itemCount">
        <span>{{ itemCount }}</span>
      </slot>
    </div>

    <div class="tw:contents tw:sm:flex tw:sm:min-w-0 tw:sm:items-center tw:sm:gap-2">
      <UiSelect
        v-if="pageSizes.length > 0"
        :model-value="pageSize"
        :options="pageSizeOptions"
        :disabled="disabled"
        :aria-label="uiLabel('pageSize', 'Page size')"
        size="sm"
        class="tw:w-auto tw:min-w-[92px]"
        @update:model-value="onPageSizeChange"
      />

      <div class="tw:flex tw:w-full tw:min-w-0 tw:items-center tw:gap-1 tw:sm:w-80">
        <button
          type="button"
          :disabled="disabled || page <= 1"
          :aria-label="uiLabel('previousPage', 'Previous page')"
          class="tw:inline-flex tw:h-8 tw:w-8 tw:shrink-0 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-border tw:bg-background tw:text-foreground tw:transition-colors tw:hover:bg-accent tw:disabled:cursor-not-allowed tw:disabled:opacity-40"
          @click="goToPage(page - 1)"
        >
          <ChevronLeft class="tw:h-4 tw:w-4 tw:rtl:rotate-180" />
        </button>

        <div ref="pageStrip" class="tw:flex tw:min-w-0 tw:flex-1 tw:justify-center-safe tw:overflow-x-auto tw:[scrollbar-width:none] tw:sm:gap-1 tw:[&>*]:shrink-0">
          <template v-for="item in visiblePages" :key="item">
            <span
              v-if="typeof item !== 'number'"
              class="tw:inline-flex tw:h-8 tw:w-6 tw:items-center tw:justify-center tw:text-muted-foreground"
            >
              …
            </span>
            <button
              v-else
              type="button"
              :disabled="disabled"
              :aria-current="item === page ? 'page' : undefined"
              class="tw:inline-flex tw:h-8 tw:min-w-7 tw:sm:min-w-8 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:px-1 tw:sm:px-2 tw:text-xs tw:font-medium tw:transition-colors tw:disabled:cursor-not-allowed tw:disabled:opacity-50"
              :class="item === page
                ? 'tw:border-brand tw:bg-brand-soft tw:text-brand'
                : 'tw:border-transparent tw:bg-transparent tw:text-foreground tw:hover:border-border tw:hover:bg-accent'"
              @click="goToPage(item)"
            >
              {{ item }}
            </button>
          </template>
        </div>

        <button
          type="button"
          :disabled="disabled || page >= pageCount"
          :aria-label="uiLabel('nextPage', 'Next page')"
          class="tw:inline-flex tw:h-8 tw:w-8 tw:shrink-0 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-border tw:bg-background tw:text-foreground tw:transition-colors tw:hover:bg-accent tw:disabled:cursor-not-allowed tw:disabled:opacity-40"
          @click="goToPage(page + 1)"
        >
          <ChevronRight class="tw:h-4 tw:w-4 tw:rtl:rotate-180" />
        </button>
      </div>
    </div>
  </div>
</template>
