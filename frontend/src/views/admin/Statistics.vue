<script setup lang="ts">
import { computed, defineAsyncComponent, ref, useId, watch } from 'vue'
import { useAsyncState } from '@vueuse/core'
import { useThemeVars } from 'naive-ui'
import { CalendarRange, ChevronDown, RefreshCw } from '@lucide/vue'
import { useScopedI18n } from '@/i18n/app'
import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'

const StatisticsTrend = defineAsyncComponent(() => import('./StatisticsTrend.vue'))
const chartGroup = `statistics-${useId()}`

type DateRangeTuple = [string, string]

interface PresetOption {
    days: number
    label: string
}

interface TrendRow {
    day: string
    count: number
}

const totalMetrics = ['mailCount', 'addressCount', 'userCount', 'sendMailCount',
    'activeAddressCount7days', 'activeAddressCount30days', 'activeUserCount7days', 'activeUserCount30days'] as const
type TotalMetricKey = typeof totalMetrics[number]
type StatisticsTotals = Partial<Record<TotalMetricKey, number>>

interface StatisticsApiResponse {
    trends: Record<string, TrendRow[]>
    totals?: StatisticsTotals
}

interface DailyPoint {
    day: string
    [key: string]: string | number
}

interface DashboardData {
    daily: DailyPoint[]
    totals?: StatisticsTotals
}

interface StatisticsParams {
    from: string
    to: string
    granularity: string
    includeTotals?: string
}

const DAY = 86400000
const presets: PresetOption[] = [{ days: 1, label: 'today' }, { days: 7, label: 'days7' }, { days: 30, label: 'days30' }]
const { t, locale } = useScopedI18n('views.admin.Statistics')
const numberFormat = computed(() => new Intl.NumberFormat(locale.value))
const format = (value: number): string => numberFormat.value.format(value)
const theme = useThemeVars()
const utcDay = (): string => new Date().toISOString().slice(0, 10)
const presetRange = (days: number, today = utcDay()): DateRangeTuple => [
    new Date(Date.parse(today) - (days - 1) * DAY).toISOString().slice(0, 10),
    today,
]
const range = ref<DateRangeTuple>(presetRange(7))
const preset = ref<PresetOption | null>(presets[1])
const showTime = ref(false)
const draftRange = ref<DateRangeTuple>([...range.value])
const from = computed(() => range.value[0])
const to = computed(() => range.value[1])
const validRange = (dates: DateRangeTuple | null | undefined): dates is DateRangeTuple => Boolean(
    dates && Date.parse(dates[1]) - Date.parse(dates[0]) < 30 * DAY
)
const draftError = computed(() => validRange(draftRange.value) ? '' : t('rangeLimit'))
const rangeLabel = computed(() => preset.value ? t(preset.value.label) : range.value.join(' – '))
const panels = computed(() => [
    { metric: 'mailCount', title: t('received'), color: theme.value.primaryColor },
    { metric: 'sendMailCount', title: t('sent'), color: theme.value.warningColorPressed },
    { metric: 'userCount', title: t('newUsers'), color: theme.value.textColor2 },
    { metric: 'addressCount', title: t('newAddresses'), color: theme.value.infoColor },
])

const fetchDashboard = async (params: StatisticsParams, previousTotals?: StatisticsTotals): Promise<DashboardData> => {
    const query = new URLSearchParams()
    query.set('from', params.from)
    query.set('to', params.to)
    query.set('granularity', params.granularity)
    if (params.includeTotals) query.set('includeTotals', params.includeTotals)
    const data = await api.fetch<StatisticsApiResponse>(`/admin/statistics?${query}`, { showLoading: false })
    const counts = Object.entries(data.trends).map(
        ([key, rows]): [string, Map<string, number>] => [key, new Map(rows.map(row => [row.day, row.count]))]
    )
    const start = Date.parse(params.from.slice(0, 10))
    const length = (Date.parse(params.to.slice(0, 10)) - start) / DAY
    const daily: DailyPoint[] = Array.from({ length }, (_, i) => {
        const day = new Date(start + i * DAY).toISOString().slice(0, 10)
        return { day, ...Object.fromEntries(counts.map(([key, values]) => [key, values.get(day) ?? 0])) }
    })
    return { daily, totals: data.totals ?? previousTotals }
}
const { state: statistics, isLoading: loading, error, executeImmediate: loadStatistics } = useAsyncState<
    DashboardData | null,
    [StatisticsParams, StatisticsTotals | undefined]
>(
    fetchDashboard, null, { immediate: false, resetOnExecute: false, onError: () => {} },
)
const totals = computed(() => statistics.value?.totals)
const fetchStatistics = (refresh = false) => {
    const endDay = new Date(Date.parse(to.value) + DAY).toISOString().slice(0, 10)
    const params: StatisticsParams = { from: `${from.value} 00:00:00`, to: `${endDay} 00:00:00`, granularity: 'day' }
    if (refresh || !totals.value) params.includeTotals = 'true'
    return loadStatistics(params, totals.value)
}
const loadError = computed(() => error.value ? getErrorMessage(error.value, t('loadError')) : '')
const syncPresetRange = () => {
    const today = utcDay()
    if (!preset.value || to.value === today) return false
    range.value = presetRange(preset.value.days, today)
    return true
}
const refreshVersion = ref(0)
const refresh = () => {
    syncPresetRange()
    refreshVersion.value++
}
const selectPreset = (option: PresetOption) => {
    preset.value = option
    range.value = presetRange(option.days)
    showTime.value = false
}
const applyRange = (_: unknown, dates: DateRangeTuple | null) => {
    if (!validRange(dates)) return
    showTime.value = false
    if (dates[0] === from.value && dates[1] === to.value) return
    preset.value = null
    range.value = dates
}
watch(showTime, value => { if (value) draftRange.value = [...range.value] })
watch([from, to, refreshVersion], ([, , version], [, , previousVersion] = [undefined, undefined, undefined]) => {
    if (!syncPresetRange()) fetchStatistics(version !== previousVersion)
}, { immediate: true })
</script>

<template>
    <section class="dashboard tw:space-y-5 tw:text-start tw:tabular-nums tw:text-foreground" :aria-busy="loading">
        <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-end tw:gap-2 tw:border-b tw:border-border tw:pb-4">
            <n-popover v-model:show="showTime" trigger="click" placement="bottom-end" :show-arrow="false" :style="{ padding: 0 }">
                <template #trigger>
                    <UiButton
                        variant="outline"
                        size="sm"
                        :disabled="loading"
                        :aria-label="t('dateRange')"
                        :aria-expanded="showTime"
                        aria-haspopup="dialog"
                        :title="`${from} – ${to}`"
                    >
                        <CalendarRange class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                        <span>{{ rangeLabel }}</span>
                        <ChevronDown class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:opacity-70" />
                    </UiButton>
                </template>
                <div class="time-panel" role="dialog" :aria-label="t('dateRange')" @keydown.esc="showTime = false">
                    <n-scrollbar style="max-height: 60vh">
                        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:border-b tw:border-border tw:px-4 tw:py-3">
                            <UiButton
                                v-for="option in presets"
                                :key="option.days"
                                :variant="preset?.days === option.days ? 'brand' : 'outline'"
                                size="sm"
                                @click="selectPreset(option)"
                            >
                                {{ t(option.label) }}
                            </UiButton>
                            <UiBadge variant="default">UTC</UiBadge>
                        </div>
                        <n-date-picker v-model:formatted-value="draftRange" value-format="yyyy-MM-dd" panel type="daterange" :actions="['confirm']"
                            :is-date-disabled="(timestamp: number) => timestamp > new Date(`${utcDay()}T00:00:00`).getTime()" @confirm="applyRange">
                            <template #footer><span class="tw:text-xs tw:text-muted-foreground">{{ draftError || t('rangeHelp') }}</span></template>
                            <template #confirm="{ onConfirm, disabled }">
                                <UiButton variant="brand" size="sm" :disabled="disabled || !!draftError" @click="onConfirm">{{ t('applyRange') }}</UiButton>
                            </template>
                        </n-date-picker>
                    </n-scrollbar>
                </div>
            </n-popover>
            <UiButton variant="outline" size="sm" :loading="loading" :disabled="loading" @click="refresh">
                <RefreshCw v-if="!loading" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('refresh') }}</span>
            </UiButton>
        </div>

        <UiAlert v-if="loadError" variant="destructive" class="error">
            <span>{{ loadError }}</span>
        </UiAlert>

        <div class="totals tw:grid tw:grid-cols-2 tw:gap-3.5 tw:lg:grid-cols-4">
            <div
                v-for="key in totalMetrics"
                :key="key"
                class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:shadow-xs tw:transition-colors tw:hover:border-brand/30"
            >
                <div class="tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t(key) }}</div>
                <div class="tw:mt-2 tw:text-2xl tw:font-semibold tw:tracking-tight tw:text-foreground tw:tabular-nums">
                    <template v-if="totals?.[key] != null">{{ format(totals[key]) }}</template>
                    <n-skeleton v-else-if="loading" height="30px" width="90px" />
                    <span v-else class="tw:text-muted-foreground">—</span>
                </div>
            </div>
        </div>

        <div v-if="loading" class="tw:grid tw:grid-cols-1 tw:gap-4 tw:md:grid-cols-2">
            <n-skeleton v-for="panel in panels" :key="panel.metric" height="322px" style="border-radius: 12px;" />
        </div>
        <div v-else-if="!loadError && statistics?.daily.length" class="tw:grid tw:grid-cols-1 tw:gap-4 tw:md:grid-cols-2">
            <StatisticsTrend v-for="panel in panels" :key="panel.metric" v-bind="panel" :points="statistics.daily" :group="chartGroup" />
        </div>
    </section>
</template>

<style scoped>
.time-panel { max-width: calc(100vw - 24px); }
.time-panel :deep(.n-scrollbar-container) { overscroll-behavior: contain; }
@media (max-width: 650px) {
    .time-panel :deep(.n-date-panel--daterange) { grid-template-areas: "left-calendar" "right-calendar" "footer" "action"; }
    .time-panel :deep(.n-date-panel__vertical-divider) { display: none; }
}
</style>
