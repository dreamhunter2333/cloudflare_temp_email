<script setup lang="ts" generic="T extends Record<string, any>">
import { computed, defineComponent, h, ref, type PropType, type VNodeChild } from 'vue'
import { useElementSize } from '@vueuse/core'
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Minus } from '@lucide/vue'
import { useUiLabel } from './useUiLabel'

export type UiTableSortOrder = 'ascend' | 'descend' | false

export interface UiTableColumn<Row = Record<string, any>> {
  key: string
  title?: string
  width?: number | string
  minWidth?: number | string
  align?: 'left' | 'center' | 'right'
  /** Pin at most one column per edge ('left' = inline-start, 'right' = inline-end). */
  fixed?: 'left' | 'right'
  sorter?: boolean
  sortOrder?: UiTableSortOrder
  render?: (row: Row, index: number) => VNodeChild
}

export interface UiTableSortState {
  columnKey: string
  order: UiTableSortOrder
}

const props = defineProps({
  columns: { type: Array as PropType<UiTableColumn<T>[]>, required: true },
  data: { type: Array as PropType<T[]>, default: () => [] },
  rowKey: { type: Function as PropType<(row: T) => string | number>, required: true },
  selectable: { type: Boolean, default: false },
  checkedRowKeys: { type: Array as PropType<Array<string | number>>, default: () => [] },
  minWidth: { type: [Number, String], default: '100%' },
  emptyText: { type: String, default: '—' },
})

const emit = defineEmits<{
  (e: 'update:checkedRowKeys', value: Array<string | number>): void
  (e: 'update:sorter', value: UiTableSortState): void
}>()

const uiLabel = useUiLabel()

const CellRenderer = defineComponent({
  name: 'UiTableCellRenderer',
  props: {
    renderFn: { type: Function as PropType<(row: T, index: number) => VNodeChild>, required: true },
    row: { type: Object as PropType<T>, required: true },
    index: { type: Number, required: true },
  },
  setup(cellProps) {
    return () => cellProps.renderFn(cellProps.row, cellProps.index)
  },
})

const checkedSet = computed(() => new Set(props.checkedRowKeys))
const allKeys = computed(() => props.data.map(row => props.rowKey(row)))
const allChecked = computed(() => allKeys.value.length > 0 && allKeys.value.every(k => checkedSet.value.has(k)))
const someChecked = computed(() => allKeys.value.some(k => checkedSet.value.has(k)) && !allChecked.value)

const toggleAll = () => {
  if (allChecked.value) {
    const pageSet = new Set(allKeys.value)
    emit('update:checkedRowKeys', props.checkedRowKeys.filter(k => !pageSet.has(k)))
  } else {
    const merged = new Set(props.checkedRowKeys)
    allKeys.value.forEach(k => merged.add(k))
    emit('update:checkedRowKeys', Array.from(merged))
  }
}

const toggleRow = (key: string | number) => {
  if (checkedSet.value.has(key)) {
    emit('update:checkedRowKeys', props.checkedRowKeys.filter(k => k !== key))
  } else {
    emit('update:checkedRowKeys', [...props.checkedRowKeys, key])
  }
}

const toggleSort = (col: UiTableColumn<T>) => {
  if (!col.sorter) return
  let next: UiTableSortOrder = 'ascend'
  if (col.sortOrder === 'ascend') next = 'descend'
  else if (col.sortOrder === 'descend') next = false
  emit('update:sorter', { columnKey: col.key, order: next })
}

const selectThRef = ref<HTMLElement | null>(null)
const { width: selectColWidth } = useElementSize(
  selectThRef,
  { width: 44, height: 0 },
  { box: 'border-box' },
)

const hasLeftFixed = computed(() => props.columns.some(c => c.fixed === 'left'))

const stickyEdges = computed(() => {
  let lastLeftKey = ''
  let firstRightKey = ''
  for (const col of props.columns) {
    if (col.fixed === 'left') lastLeftKey = col.key
    if (col.fixed === 'right' && !firstRightKey) firstRightKey = col.key
  }
  return { lastLeftKey, firstRightKey }
})

const formatDim = (val?: number | string) => {
  if (val === undefined) return undefined
  return typeof val === 'number' ? `${val}px` : val
}

const colStyle = (col: UiTableColumn<T>) => {
  const style: Record<string, string | undefined> = {
    width: formatDim(col.width),
    minWidth: formatDim(col.minWidth),
  }
  if (col.fixed === 'left') {
    style.insetInlineStart = `${props.selectable ? selectColWidth.value : 0}px`
  } else if (col.fixed === 'right') {
    style.insetInlineEnd = '0px'
  }
  return style
}

const stickyThClass = (col: UiTableColumn<T>) => {
  if (!col.fixed) return ''
  const edge = col.key === stickyEdges.value.lastLeftKey
    ? 'ui-sticky-left-edge'
    : col.key === stickyEdges.value.firstRightKey
      ? 'ui-sticky-right-edge'
      : ''
  return `tw:sticky tw:z-20 tw:bg-secondary ${edge}`
}

const stickyTdClass = (col: UiTableColumn<T>, isSelected: boolean) => {
  if (!col.fixed) return ''
  const edge = col.key === stickyEdges.value.lastLeftKey
    ? 'ui-sticky-left-edge'
    : col.key === stickyEdges.value.firstRightKey
      ? 'ui-sticky-right-edge'
      : ''
  const bg = isSelected ? 'tw:bg-secondary' : 'tw:bg-card tw:group-hover/row:bg-accent'
  return `tw:sticky tw:z-10 ${bg} ${edge}`
}

const alignClass = (align?: 'left' | 'center' | 'right') => {
  if (align === 'center') return 'tw:text-center'
  if (align === 'right') return 'tw:text-right'
  return 'tw:text-start'
}

const tableMinWidth = computed(() => formatDim(props.minWidth))
const totalColSpan = computed(() => props.columns.length + (props.selectable ? 1 : 0))
</script>

<template>
  <div class="tw:box-border tw:overflow-hidden tw:rounded-xl tw:border tw:border-border tw:bg-card tw:shadow-xs">
    <div class="ui-table-scroll tw:w-full tw:overflow-x-auto">
      <table
        class="tw:w-full tw:border-collapse tw:text-start tw:text-[13px]"
        :style="{ minWidth: tableMinWidth }"
      >
        <thead>
          <tr class="tw:border-b tw:border-border tw:bg-muted/40">
            <th
              v-if="selectable"
              ref="selectThRef"
              class="tw:w-11 tw:px-3.5 tw:py-2.5 tw:text-center"
              :class="hasLeftFixed ? 'tw:sticky tw:start-0 tw:z-20 tw:bg-secondary' : ''"
            >
              <button
                type="button"
                role="checkbox"
                :aria-checked="allChecked ? 'true' : (someChecked ? 'mixed' : 'false')"
                :aria-label="uiLabel('selectAll', 'Select all')"
                class="tw:inline-flex tw:h-4 tw:w-4 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-[4px] tw:border tw:p-0 tw:transition-colors"
                :class="allChecked || someChecked
                  ? 'tw:border-brand tw:bg-brand tw:text-brand-foreground'
                  : 'tw:border-border tw:bg-background tw:hover:border-foreground/40'"
                @click="toggleAll"
              >
                <Check v-if="allChecked" class="tw:h-3 tw:w-3 tw:stroke-[2.5]" />
                <Minus v-else-if="someChecked" class="tw:h-3 tw:w-3 tw:stroke-[2.5]" />
              </button>
            </th>
            <th
              v-for="col in columns"
              :key="col.key"
              :style="colStyle(col)"
              :aria-sort="col.sorter ? (col.sortOrder === 'ascend' ? 'ascending' : col.sortOrder === 'descend' ? 'descending' : 'none') : undefined"
              class="tw:whitespace-nowrap tw:px-3.5 tw:py-2.5 tw:text-xs tw:font-medium tw:text-muted-foreground"
              :class="[alignClass(col.align), stickyThClass(col)]"
            >
              <button
                v-if="col.sorter"
                type="button"
                class="tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1 tw:border-0 tw:bg-transparent tw:p-0 tw:text-xs tw:font-medium tw:text-muted-foreground tw:transition-colors tw:hover:text-foreground"
                @click="toggleSort(col)"
              >
                <span>{{ col.title }}</span>
                <ArrowUp v-if="col.sortOrder === 'ascend'" class="tw:h-3.5 tw:w-3.5 tw:text-brand" />
                <ArrowDown v-else-if="col.sortOrder === 'descend'" class="tw:h-3.5 tw:w-3.5 tw:text-brand" />
                <ArrowUpDown v-else class="tw:h-3.5 tw:w-3.5 tw:opacity-50" />
              </button>
              <span v-else>{{ col.title }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="data.length === 0">
            <td :colspan="totalColSpan" class="tw:px-4 tw:py-10 tw:text-center tw:text-sm tw:text-muted-foreground">
              <slot name="empty">{{ emptyText }}</slot>
            </td>
          </tr>
          <tr
            v-for="(row, rowIdx) in data"
            v-else
            :key="rowKey(row)"
            class="tw:group/row tw:border-b tw:border-border/70 tw:transition-colors tw:last:border-b-0 tw:hover:bg-accent/50"
            :class="selectable && checkedSet.has(rowKey(row)) ? 'tw:bg-brand-soft/30' : ''"
          >
            <td
              v-if="selectable"
              class="tw:w-11 tw:px-3.5 tw:py-2.5 tw:text-center"
              :class="hasLeftFixed ? (checkedSet.has(rowKey(row)) ? 'tw:sticky tw:start-0 tw:z-10 tw:bg-secondary' : 'tw:sticky tw:start-0 tw:z-10 tw:bg-card tw:group-hover/row:bg-accent') : ''"
            >
              <button
                type="button"
                role="checkbox"
                :aria-checked="checkedSet.has(rowKey(row)) ? 'true' : 'false'"
                :aria-label="`${uiLabel('selectRow', 'Select row')} ${rowKey(row)}`"
                class="tw:inline-flex tw:h-4 tw:w-4 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-[4px] tw:border tw:p-0 tw:transition-colors"
                :class="checkedSet.has(rowKey(row))
                  ? 'tw:border-brand tw:bg-brand tw:text-brand-foreground'
                  : 'tw:border-border tw:bg-background tw:hover:border-foreground/40'"
                @click="toggleRow(rowKey(row))"
              >
                <Check v-if="checkedSet.has(rowKey(row))" class="tw:h-3 tw:w-3 tw:stroke-[2.5]" />
              </button>
            </td>
            <td
              v-for="col in columns"
              :key="col.key"
              :style="colStyle(col)"
              class="tw:px-3.5 tw:py-2.5 tw:align-middle tw:text-foreground"
              :class="[alignClass(col.align), stickyTdClass(col, selectable && checkedSet.has(rowKey(row)))]"
            >
              <CellRenderer v-if="col.render" :render-fn="col.render" :row="row" :index="rowIdx" />
              <template v-else>{{ row[col.key] }}</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="$slots.footer" class="tw:border-t tw:border-border tw:bg-muted/20 tw:px-3.5 tw:py-2.5">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.ui-table-scroll {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.ui-table-scroll::-webkit-scrollbar {
  display: none;
}

.ui-sticky-left-edge {
  box-shadow: 6px 0 10px -6px rgba(0, 0, 0, 0.12);
}

.ui-sticky-right-edge {
  box-shadow: -6px 0 10px -6px rgba(0, 0, 0, 0.12);
}

html[dir='rtl'] .ui-sticky-left-edge {
  box-shadow: -6px 0 10px -6px rgba(0, 0, 0, 0.12);
}

html[dir='rtl'] .ui-sticky-right-edge {
  box-shadow: 6px 0 10px -6px rgba(0, 0, 0, 0.12);
}
</style>
