import { computed } from 'vue'
import type { Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { getLocaleDirection } from '../i18n/locale-registry'
import { DEFAULT_LOCALE, isSupportedLocale } from '../i18n/utils'

// Naive UI's horizontal NSplit measures positions from the left edge and reports
// the width of the left pane. In RTL the mailbox list is the right pane, so the
// reported value is 1 - list width. Only the reported value is converted: the
// list (first pane) is always rendered at the stored fraction.
export const useMailboxSplit = (listSize: Ref<number>) => {
  const { locale } = useI18n({ useScope: 'global' })
  const isRtl = computed(() => getLocaleDirection(isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE) === 'rtl')
  // The first pane is always the list, so it is rendered at the list fraction in both directions.
  const splitSize = computed(() => listSize.value)
  const splitMin = computed(() => (isRtl.value ? 0.25 : 0))
  const splitMax = computed(() => (isRtl.value ? 1 : 0.75))
  const onSplitUpdate = (value: number) => {
    const next = isRtl.value ? 1 - value : value
    if (Math.abs(next - listSize.value) > 1e-3) listSize.value = next // ignore sub-pixel noise from a press without a move
  }
  return { splitSize, splitMin, splitMax, onSplitUpdate }
}
