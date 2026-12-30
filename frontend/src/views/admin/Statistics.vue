<script setup lang="ts">
import { computed, defineAsyncComponent, ref, useId, watch } from 'vue'
import { onClickOutside, useAsyncState, useEventListener } from '@vueuse/core'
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
const utcDay = (): string => new Date().toISOString().slice(0, 10)
const presetRange = (days: number, today = utcDay()): DateRangeTuple => [
    new Date(Date.parse(today) - (days - 1) * DAY).toISOString().slice(0, 10),
    today,
]
const range = ref<DateRangeTuple>(presetRange(7))
const preset = ref<PresetOption | null>(presets[1])
const showTime = ref(false)
const pickerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({})
onClickOutside(pickerRef, () => { showTime.value = false })

const updatePanelPosition = () => {
    const el = pickerRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const margin = 12
    const spaceBelow = window.innerHeight - rect.bottom - margin
    const spaceAbove = rect.top - margin
    const style: Record<string, string> = {}
    if (spaceBelow >= 220) {
        style.top = `${rect.bottom + 8}px`
        style.maxHeight = `${window.innerHeight - rect.bottom - 20}px`
    } else if (spaceAbove >= 220) {
        style.bottom = `${window.innerHeight - rect.top + 8}px`
        style.maxHeight = `${rect.top - 20}px`
    } else {
        style.top = `${margin}px`
        style.maxHeight = `${Math.max(120, window.innerHeight - margin * 2)}px`
    }
    if (window.innerWidth >= 640) {
        const isRtl = document.documentElement.dir === 'rtl' || getComputedStyle(el).direction === 'rtl'
        if (isRtl) {
            style.left = `${Math.max(margin, Math.min(rect.left, window.innerWidth - 320 - margin))}px`
        } else {
            style.right = `${Math.max(margin, window.innerWidth - rect.right)}px`
        }
    }
    panelStyle.value = style
}
useEventListener(window, 'resize', () => {
    if (showTime.value) updatePanelPosition()
})
useEventListener(window, 'scroll', (e: Event) => {
    if (!showTime.value) return
    if (panelRef.value && e.target instanceof Node && panelRef.value.contains(e.target)) return
    showTime.value = false
}, { capture: true, passive: true })

const draftFrom = ref(range.value[0])
const draftTo = ref(range.value[1])
const from = computed(() => range.value[0])
const to = computed(() => range.value[1])
const validRange = (dates: DateRangeTuple | null | undefined): dates is DateRangeTuple => Boolean(
    dates && dates[0] && dates[1] && dates[0] <= dates[1] && dates[1] <= utcDay() && Date.parse(dates[1]) - Date.parse(dates[0]) < 30 * DAY
)
const draftError = computed(() => validRange([draftFrom.value, draftTo.value]) ? '' : t('rangeLimit'))
const rangeLabel = computed(() => preset.value ? t(preset.value.label) : range.value.join(' – '))
const panels = computed(() => [
    { metric: 'mailCount', title: t('received'), color: '#10b981' },
    { metric: 'sendMailCount', title: t('sent'), color: '#f59e0b' },
    { metric: 'userCount', title: t('newUsers'), color: '#64748b' },
    { metric: 'addressCount', title: t('newAddresses'), color: '#3b82f6' },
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
const applyDraftRange = () => {
    const dates: DateRangeTuple = [draftFrom.value, draftTo.value]
    if (!validRange(dates)) return
    showTime.value = false
    if (dates[0] === from.value && dates[1] === to.value) return
    preset.value = null
    range.value = dates
}
watch(showTime, value => {
    if (value) {
        draftFrom.value = range.value[0]
        draftTo.value = range.value[1]
        updatePanelPosition()
    }
})
watch([from, to, refreshVersion], ([, , version], [, , previousVersion] = [undefined, undefined, undefined]) => {
    if (!syncPresetRange()) fetchStatistics(version !== previousVersion)
}, { immediate: true })
</script>

<template>
    <section class="dashboard tw:space-y-5 tw:text-start tw:tabular-nums tw:text-foreground" :aria-busy="loading">
        <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-end tw:gap-2 tw:border-b tw:border-border tw:pb-4">
            <div ref="pickerRef" class="tw:relative" @keydown.esc="showTime = false">
                <UiButton
                    variant="outline"
                    size="sm"
                    :disabled="loading"
                    :aria-label="t('dateRange')"
                    :aria-expanded="showTime"
                    aria-haspopup="dialog"
                    :title="`${from} – ${to}`"
                    @click="showTime = !showTime"
                >
                    <CalendarRange class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                    <span>{{ rangeLabel }}</span>
                    <ChevronDown class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:opacity-70" />
                </UiButton>

                <div
                    v-if="showTime"
                    ref="panelRef"
                    role="dialog"
                    :aria-label="t('dateRange')"
                    class="tw:fixed tw:box-border tw:inset-x-3 tw:z-30 tw:w-auto tw:overflow-y-auto tw:overscroll-contain tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:shadow-lg tw:space-y-3.5 tw:sm:inset-x-auto tw:sm:w-[354px]"
                    :style="panelStyle"
                    @keydown.esc="showTime = false"
                >
                    <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
                        <UiButton
                            v-for="option in presets"
                            :key="option.days"
                            :variant="preset?.days === option.days ? 'brand' : 'outline'"
                            size="sm"
                            @click="selectPreset(option)"
                        >
                            {{ t(option.label) }}
                        </UiButton>
                        <UiBadge variant="default" class="tw:ms-auto">UTC</UiBadge>
                    </div>

                    <div class="tw:grid tw:grid-cols-2 tw:gap-2 tw:border-t tw:border-border tw:pt-3">
                        <input
                            v-model="draftFrom"
                            type="date"
                            :max="utcDay()"
                            aria-label="Start date"
                            class="tw:box-border tw:h-8 tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-2 tw:text-xs tw:text-foreground tw:outline-none tw:focus:border-ring"
                        />
                        <input
                            v-model="draftTo"
                            type="date"
                            :max="utcDay()"
                            aria-label="End date"
                            class="tw:box-border tw:h-8 tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-2 tw:text-xs tw:text-foreground tw:outline-none tw:focus:border-ring"
                        />
                    </div>

                    <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                        <span class="tw:text-xs" :class="draftError ? 'tw:text-destructive' : 'tw:text-muted-foreground'">
                            {{ draftError || t('rangeHelp') }}
                        </span>
                        <UiButton variant="brand" size="sm" :disabled="!!draftError" @click="applyDraftRange">
                            {{ t('applyRange') }}
                        </UiButton>
                    </div>
                </div>
            </div>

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
                    <div v-else-if="loading" class="tw:h-[30px] tw:w-[90px] tw:animate-pulse tw:rounded-md tw:bg-muted" />
                    <span v-else class="tw:text-muted-foreground">—</span>
                </div>
            </div>
        </div>

        <div v-if="loading" class="tw:grid tw:grid-cols-1 tw:gap-4 tw:md:grid-cols-2">
            <div
                v-for="panel in panels"
                :key="panel.metric"
                class="tw:h-[322px] tw:animate-pulse tw:rounded-xl tw:border tw:border-border tw:bg-muted/60"
            />
        </div>
        <div v-else-if="!loadError && statistics?.daily.length" class="tw:grid tw:grid-cols-1 tw:gap-4 tw:md:grid-cols-2">
            <StatisticsTrend v-for="panel in panels" :key="panel.metric" v-bind="panel" :points="statistics.daily" :group="chartGroup" />
        </div>
    </section>
</template>
