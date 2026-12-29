<script setup lang="ts">
import { computed, watch, type PropType } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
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

const visiblePages = computed<Array<number | 'ellipsis-left' | 'ellipsis-right'>>(() => {
  const total = pageCount.value
  const current = props.page
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const items: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) items.push('ellipsis-left')
  for (let p = start; p <= end; p++) items.push(p)
  if (end < total - 1) items.push('ellipsis-right')
  items.push(total)
  return items
})

const goToPage = (target: number) => {
  if (props.disabled) return
  const clamped = Math.min(Math.max(1, target), pageCount.value)
  if (clamped !== props.page) {
    emit('update:page', clamped)
  }
}

const onPageSizeChange = (event: Event) => {
  if (props.disabled) return
  const next = Number((event.target as HTMLSelectElement).value)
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

    <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
      <select
        v-if="pageSizes.length > 0"
        :value="pageSize"
        :disabled="disabled"
        :aria-label="uiLabel('pageSize', 'Page size')"
        class="tw:box-border tw:h-8 tw:cursor-pointer tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-2 tw:text-xs tw:text-foreground tw:outline-none tw:transition-colors tw:focus:border-ring tw:disabled:cursor-not-allowed tw:disabled:opacity-50"
        @change="onPageSizeChange"
      >
        <option v-for="size in pageSizes" :key="size" :value="size">
          {{ size }} / {{ uiLabel('page', 'page') }}
        </option>
      </select>

      <div class="tw:flex tw:max-w-full tw:flex-wrap tw:items-center tw:gap-1">
        <button
          type="button"
          :disabled="disabled || page <= 1"
          :aria-label="uiLabel('previousPage', 'Previous page')"
          class="tw:inline-flex tw:h-8 tw:w-8 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-border tw:bg-background tw:text-foreground tw:transition-colors tw:hover:bg-accent tw:disabled:cursor-not-allowed tw:disabled:opacity-40"
          @click="goToPage(page - 1)"
        >
          <ChevronLeft class="tw:h-4 tw:w-4" />
        </button>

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
            class="tw:inline-flex tw:h-8 tw:min-w-8 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:px-2 tw:text-xs tw:font-medium tw:transition-colors tw:disabled:cursor-not-allowed tw:disabled:opacity-50"
            :class="item === page
              ? 'tw:border-brand tw:bg-brand-soft tw:text-brand'
              : 'tw:border-transparent tw:bg-transparent tw:text-foreground tw:hover:border-border tw:hover:bg-accent'"
            @click="goToPage(item)"
          >
            {{ item }}
          </button>
        </template>

        <button
          type="button"
          :disabled="disabled || page >= pageCount"
          :aria-label="uiLabel('nextPage', 'Next page')"
          class="tw:inline-flex tw:h-8 tw:w-8 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-border tw:bg-background tw:text-foreground tw:transition-colors tw:hover:bg-accent tw:disabled:cursor-not-allowed tw:disabled:opacity-40"
          @click="goToPage(page + 1)"
        >
          <ChevronRight class="tw:h-4 tw:w-4" />
        </button>
      </div>
    </div>
  </div>
</template>
